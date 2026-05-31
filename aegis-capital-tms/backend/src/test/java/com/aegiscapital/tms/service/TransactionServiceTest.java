package com.aegiscapital.tms.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.aegiscapital.tms.dto.transaction.TransactionResponse;
import com.aegiscapital.tms.dto.transaction.TransferRequest;
import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.Transaction;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AccountStatus;
import com.aegiscapital.tms.enums.AccountType;
import com.aegiscapital.tms.enums.TransactionStatus;
import com.aegiscapital.tms.enums.TransactionType;
import com.aegiscapital.tms.repository.AccountRepository;
import com.aegiscapital.tms.repository.TransactionRepository;
import java.math.BigDecimal;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private TransactionLogService transactionLogService;

    @Mock
    private AuditLogService auditLogService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private TransactionService transactionService;

    @Test
    void transferMovesMoneyBetweenAccountsWhenPinIsValid() {
        User senderUser = user(10L, "Asha", "Rao");
        User receiverUser = user(20L, "David", "Kim");
        Account sender = account(1L, "111111111111", senderUser, new BigDecimal("1000.00"));
        Account receiver = account(2L, "222222222222", receiverUser, new BigDecimal("500.00"));

        when(accountRepository.findByIdAndUserId(1L, 10L)).thenReturn(Optional.of(sender));
        when(accountRepository.findByAccountNumber("222222222222")).thenReturn(Optional.of(receiver));
        when(passwordEncoder.matches("1234", "pin-hash")).thenReturn(true);
        when(transactionLogService.newReference()).thenReturn("TXN-UNIT-TEST");
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(invocation -> {
            Transaction transaction = invocation.getArgument(0);
            transaction.setId(99L);
            return transaction;
        });

        TransferRequest request = TransferRequest.builder()
                .sourceAccountId(1L)
                .targetAccountNumber("222222222222")
                .amount(new BigDecimal("100.00"))
                .transactionPin("1234")
                .build();

        TransactionResponse response = transactionService.transfer(10L, request, "127.0.0.1");

        assertNotNull(response);
        assertEquals(TransactionType.TRANSFER, response.getType());
        assertEquals(TransactionStatus.SUCCESS, response.getStatus());
        assertEquals(new BigDecimal("900.00"), sender.getBalance());
        assertEquals(new BigDecimal("600.00"), receiver.getBalance());
        assertEquals("Asha Rao", response.getSenderName());
        assertEquals("David Kim", response.getReceiverName());
        verify(accountRepository).flush();
        verify(transactionRepository).save(any(Transaction.class));
    }

    private User user(Long id, String firstName, String lastName) {
        return User.builder()
                .id(id)
                .firstName(firstName)
                .lastName(lastName)
                .email(firstName.toLowerCase() + "@example.com")
                .passwordHash("password-hash")
                .mobileNumber("9999999999")
                .build();
    }

    private Account account(Long id, String number, User user, BigDecimal balance) {
        return Account.builder()
                .id(id)
                .accountNumber(number)
                .accountType(AccountType.SAVINGS)
                .status(AccountStatus.ACTIVE)
                .balance(balance)
                .transactionPinHash("pin-hash")
                .version(0L)
                .user(user)
                .build();
    }
}
