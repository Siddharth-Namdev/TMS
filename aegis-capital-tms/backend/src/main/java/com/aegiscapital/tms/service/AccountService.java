package com.aegiscapital.tms.service;

import com.aegiscapital.tms.dto.account.AccountCreateRequest;
import com.aegiscapital.tms.dto.account.AccountResponse;
import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AccountStatus;
import com.aegiscapital.tms.enums.AuditEventType;
import com.aegiscapital.tms.exception.BadRequestException;
import com.aegiscapital.tms.exception.ResourceNotFoundException;
import com.aegiscapital.tms.repository.AccountRepository;
import com.aegiscapital.tms.repository.UserRepository;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService {

    private static final BigDecimal OPENING_BALANCE = new BigDecimal("5000.00");
    private static final long MIN_ACCOUNT_NUMBER = 100_000_000_000L;
    private static final long MAX_ACCOUNT_NUMBER = 999_999_999_999L;

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public AccountResponse createAccount(Long userId, AccountCreateRequest request, String ipAddress) {
        if (!request.getTransactionPin().equals(request.getConfirmTransactionPin())) {
            throw new BadRequestException("Transaction PIN and confirmation PIN do not match");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Account account = accountRepository.save(Account.builder()
                .accountNumber(generateAccountNumber())
                .accountType(request.getAccountType())
                .status(AccountStatus.ACTIVE)
                .balance(OPENING_BALANCE)
                .transactionPinHash(passwordEncoder.encode(request.getTransactionPin()))
                .version(0L)
                .user(user)
                .build());

        auditLogService.record(userId, AuditEventType.ACCOUNT_CREATION,
                "Account created with opening balance", ipAddress);
        return AccountResponse.from(account);
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> getAccounts(Long userId) {
        return accountRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(AccountResponse::from)
                .toList();
    }

    private String generateAccountNumber() {
        String candidate;
        do {
            long value = secureRandom.nextLong(MIN_ACCOUNT_NUMBER, MAX_ACCOUNT_NUMBER + 1);
            candidate = Long.toString(value);
        } while (accountRepository.existsByAccountNumber(candidate));
        return candidate;
    }
}
