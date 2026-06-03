package com.aegiscapital.tms.service;

import com.aegiscapital.tms.dto.account.AccountBalanceRequest;
import com.aegiscapital.tms.dto.account.AccountBalanceResponse;
import com.aegiscapital.tms.dto.account.AccountCreateRequest;
import com.aegiscapital.tms.dto.account.AccountResponse;
import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AccountStatus;
import com.aegiscapital.tms.enums.AuditEventType;
import com.aegiscapital.tms.exception.BadRequestException;
import com.aegiscapital.tms.exception.ConflictException;
import com.aegiscapital.tms.exception.ResourceNotFoundException;
import com.aegiscapital.tms.repository.AccountRepository;
import com.aegiscapital.tms.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService {

    private static final BigDecimal OPENING_BALANCE = new BigDecimal("5000.00");

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Transactional
    public AccountResponse createAccount(Long userId, AccountCreateRequest request, String ipAddress) {
        String accountNumber = normalizeAccountNumber(request.getAccountNumber());
        ensureAccountNumberAvailable(accountNumber);

        if (!request.getTransactionPin().equals(request.getConfirmTransactionPin())) {
            throw new BadRequestException("Transaction PIN and confirmation PIN do not match");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Account account;
        try {
            account = accountRepository.save(Account.builder()
                    .accountNumber(accountNumber)
                    .accountType(request.getAccountType())
                    .status(AccountStatus.ACTIVE)
                    .balance(OPENING_BALANCE)
                    .transactionPinHash(passwordEncoder.encode(request.getTransactionPin()))
                    .version(0L)
                    .user(user)
                    .build());
        } catch (DataIntegrityViolationException exception) {
            throw new ConflictException("Account number already exists");
        }

        auditLogService.record(userId, AuditEventType.ACCOUNT_CREATION,
                "Account " + mask(account.getAccountNumber()) + " created with opening balance", ipAddress);
        return AccountResponse.from(account);
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> getAccounts(Long userId) {
        return accountRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AccountBalanceResponse getBalance(Long userId,
                                             Long accountId,
                                             AccountBalanceRequest request,
                                             String ipAddress) {
        Account account = accountRepository.findByIdAndUserId(accountId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found for the logged-in user"));

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BadRequestException("Account is not active");
        }

        if (!passwordEncoder.matches(request.getTransactionPin(), account.getTransactionPinHash())) {
            auditLogService.recordRequiresNew(userId, AuditEventType.FAILED_PIN_ATTEMPT,
                    "Failed balance PIN attempt for account " + mask(account.getAccountNumber()), ipAddress);
            throw new BadRequestException("Invalid transaction PIN");
        }

        auditLogService.recordRequiresNew(userId, AuditEventType.BALANCE_VIEW,
                "Balance viewed for account " + mask(account.getAccountNumber()), ipAddress);
        return AccountBalanceResponse.from(account);
    }

    private String normalizeAccountNumber(String accountNumber) {
        String normalized = accountNumber == null ? "" : accountNumber.trim();
        if (!normalized.matches("^[0-9]{10}$")) {
            throw new BadRequestException("Account number must be exactly 10 digits");
        }
        return normalized;
    }

    private void ensureAccountNumberAvailable(String accountNumber) {
        if (accountRepository.existsByAccountNumber(accountNumber)) {
            throw new ConflictException("Account number already exists");
        }
    }

    private String mask(String accountNumber) {
        if (accountNumber == null || accountNumber.length() <= 4) {
            return "****";
        }
        return "*".repeat(accountNumber.length() - 4) + accountNumber.substring(accountNumber.length() - 4);
    }
}
