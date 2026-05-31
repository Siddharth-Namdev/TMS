package com.aegiscapital.tms.service;

import com.aegiscapital.tms.dto.transaction.DepositRequest;
import com.aegiscapital.tms.dto.transaction.RecipientLookupResponse;
import com.aegiscapital.tms.dto.transaction.TransactionResponse;
import com.aegiscapital.tms.dto.transaction.TransferRequest;
import com.aegiscapital.tms.dto.transaction.WithdrawRequest;
import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.Transaction;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AccountStatus;
import com.aegiscapital.tms.enums.AuditEventType;
import com.aegiscapital.tms.enums.TransactionStatus;
import com.aegiscapital.tms.enums.TransactionType;
import com.aegiscapital.tms.exception.BadRequestException;
import com.aegiscapital.tms.exception.ResourceNotFoundException;
import com.aegiscapital.tms.repository.AccountRepository;
import com.aegiscapital.tms.repository.TransactionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionLogService transactionLogService;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;

    @Transactional(rollbackFor = Exception.class)
    public TransactionResponse deposit(Long userId, DepositRequest request, String ipAddress) {
        BigDecimal amount = normalizeAmount(request.getAmount());
        Account account = getOwnedAccount(request.getAccountId(), userId);
        ensureActive(account);
        String receiverName = fullName(account.getUser());

        if (!passwordEncoder.matches(request.getTransactionPin(), account.getTransactionPinHash())) {
            transactionLogService.recordFailed(TransactionType.DEPOSIT, amount, null, account.getId(),
                    null, receiverName, "Invalid transaction PIN");
            auditLogService.recordRequiresNew(userId, AuditEventType.FAILED_PIN_ATTEMPT,
                    "Failed deposit PIN attempt for account " + mask(account.getAccountNumber()), ipAddress);
            throw new BadRequestException("Invalid transaction PIN");
        }

        account.setBalance(account.getBalance().add(amount));
        accountRepository.saveAndFlush(account);

        Transaction transaction = transactionRepository.save(Transaction.builder()
                .transactionReference(transactionLogService.newReference())
                .type(TransactionType.DEPOSIT)
                .status(TransactionStatus.SUCCESS)
                .amount(amount)
                .receiverAccount(account)
                .receiverName(receiverName)
                .description("Deposit completed")
                .build());

        auditLogService.record(userId, AuditEventType.DEPOSIT,
                "Deposit completed for account " + mask(account.getAccountNumber()), ipAddress);
        return TransactionResponse.from(transaction);
    }

    @Transactional(rollbackFor = Exception.class)
    public TransactionResponse withdraw(Long userId, WithdrawRequest request, String ipAddress) {
        BigDecimal amount = normalizeAmount(request.getAmount());
        Account account = getOwnedAccount(request.getAccountId(), userId);
        ensureActive(account);
        String senderName = fullName(account.getUser());

        if (!passwordEncoder.matches(request.getTransactionPin(), account.getTransactionPinHash())) {
            transactionLogService.recordFailed(TransactionType.WITHDRAWAL, amount, account.getId(), null,
                    senderName, null, "Invalid transaction PIN");
            auditLogService.recordRequiresNew(userId, AuditEventType.FAILED_PIN_ATTEMPT,
                    "Failed withdrawal PIN attempt for account " + mask(account.getAccountNumber()), ipAddress);
            throw new BadRequestException("Invalid transaction PIN");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            transactionLogService.recordFailed(TransactionType.WITHDRAWAL, amount, account.getId(), null,
                    senderName, null, "Insufficient funds");
            throw new BadRequestException("Insufficient funds");
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.saveAndFlush(account);

        Transaction transaction = transactionRepository.save(Transaction.builder()
                .transactionReference(transactionLogService.newReference())
                .type(TransactionType.WITHDRAWAL)
                .status(TransactionStatus.SUCCESS)
                .amount(amount)
                .senderAccount(account)
                .senderName(senderName)
                .description("Withdrawal completed")
                .build());

        auditLogService.record(userId, AuditEventType.WITHDRAWAL,
                "Withdrawal completed for account " + mask(account.getAccountNumber()), ipAddress);
        return TransactionResponse.from(transaction);
    }

    @Transactional(rollbackFor = Exception.class)
    public TransactionResponse transfer(Long userId, TransferRequest request, String ipAddress) {
        BigDecimal amount = normalizeAmount(request.getAmount());
        Account sender = getOwnedAccount(request.getSourceAccountId(), userId);
        Account receiver = accountRepository.findByAccountNumber(request.getTargetAccountNumber().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Target account not found"));

        if (sender.getId().equals(receiver.getId())) {
            throw new BadRequestException("Cannot transfer money to the same account");
        }

        ensureActive(sender);
        ensureActive(receiver);
        String senderName = fullName(sender.getUser());
        String receiverName = fullName(receiver.getUser());

        if (!passwordEncoder.matches(request.getTransactionPin(), sender.getTransactionPinHash())) {
            transactionLogService.recordFailed(TransactionType.TRANSFER, amount, sender.getId(), receiver.getId(),
                    senderName, receiverName, "Invalid transaction PIN");
            auditLogService.recordRequiresNew(userId, AuditEventType.FAILED_PIN_ATTEMPT,
                    "Failed transfer PIN attempt from account " + mask(sender.getAccountNumber()), ipAddress);
            throw new BadRequestException("Invalid transaction PIN");
        }

        if (sender.getBalance().compareTo(amount) < 0) {
            transactionLogService.recordFailed(TransactionType.TRANSFER, amount, sender.getId(), receiver.getId(),
                    senderName, receiverName, "Insufficient funds");
            throw new BadRequestException("Insufficient funds");
        }

        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));
        accountRepository.save(sender);
        accountRepository.save(receiver);
        accountRepository.flush();

        Transaction transaction = transactionRepository.save(Transaction.builder()
                .transactionReference(transactionLogService.newReference())
                .type(TransactionType.TRANSFER)
                .status(TransactionStatus.SUCCESS)
                .amount(amount)
                .senderAccount(sender)
                .receiverAccount(receiver)
                .senderName(senderName)
                .receiverName(receiverName)
                .description("Transfer completed")
                .build());

        auditLogService.record(userId, AuditEventType.TRANSFER,
                "Transfer completed from " + mask(sender.getAccountNumber()) + " to " + mask(receiver.getAccountNumber()),
                ipAddress);
        return TransactionResponse.from(transaction);
    }

    @Transactional(readOnly = true)
    public RecipientLookupResponse lookupRecipient(Long userId, String accountNumber, String ipAddress) {
        Account account = accountRepository.findByAccountNumber(accountNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Target account not found"));
        ensureActive(account);
        auditLogService.recordRequiresNew(userId, AuditEventType.RECIPIENT_LOOKUP,
                "Recipient lookup for account " + mask(account.getAccountNumber()), ipAddress);
        return RecipientLookupResponse.builder()
                .accountHolderName(fullName(account.getUser()))
                .maskedAccountNumber(mask(account.getAccountNumber()))
                .accountType(account.getAccountType().name())
                .build();
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getHistory(Long userId) {
        return transactionRepository.findHistoryForUser(userId)
                .stream()
                .map(TransactionResponse::from)
                .toList();
    }

    private Account getOwnedAccount(Long accountId, Long userId) {
        return accountRepository.findByIdAndUserId(accountId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found for the logged-in user"));
    }

    private void ensureActive(Account account) {
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BadRequestException("Account is not active");
        }
    }

    private BigDecimal normalizeAmount(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Amount must be greater than zero");
        }
        if (amount.scale() > 2) {
            throw new BadRequestException("Amount can have at most two decimal places");
        }
        return amount.setScale(2, RoundingMode.UNNECESSARY);
    }

    private String fullName(User user) {
        return user.getFirstName() + " " + user.getLastName();
    }

    private String mask(String accountNumber) {
        if (accountNumber == null || accountNumber.length() <= 4) {
            return "****";
        }
        return "*".repeat(accountNumber.length() - 4) + accountNumber.substring(accountNumber.length() - 4);
    }
}
