package com.aegiscapital.tms.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AccountStatus;
import com.aegiscapital.tms.enums.AccountType;
import com.aegiscapital.tms.repository.AccountRepository;
import com.aegiscapital.tms.repository.UserRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
class TransactionRollbackIntegrationTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private RollbackProbeService rollbackProbeService;

    @Test
    void rollbackRestoresBalancesWhenRuntimeExceptionOccursMidTransfer() {
        User user = userRepository.save(User.builder()
                .firstName("Mira")
                .lastName("Shah")
                .email("mira.shah@example.com")
                .passwordHash("password-hash")
                .mobileNumber("9999999999")
                .build());

        Account sender = accountRepository.saveAndFlush(account("333333333333", user, new BigDecimal("1000.00")));
        Account receiver = accountRepository.saveAndFlush(account("444444444444", user, new BigDecimal("300.00")));

        assertThrows(IllegalStateException.class,
                () -> rollbackProbeService.debitCreditThenThrow(sender.getId(), receiver.getId(), new BigDecimal("250.00")));

        Account reloadedSender = accountRepository.findById(sender.getId()).orElseThrow();
        Account reloadedReceiver = accountRepository.findById(receiver.getId()).orElseThrow();
        assertEquals(new BigDecimal("1000.00"), reloadedSender.getBalance());
        assertEquals(new BigDecimal("300.00"), reloadedReceiver.getBalance());
    }

    private Account account(String number, User user, BigDecimal balance) {
        return Account.builder()
                .accountNumber(number)
                .accountType(AccountType.SAVINGS)
                .status(AccountStatus.ACTIVE)
                .balance(balance)
                .transactionPinHash("pin-hash")
                .version(0L)
                .user(user)
                .build();
    }

    @TestConfiguration
    static class RollbackProbeConfiguration {

        @Bean
        RollbackProbeService rollbackProbeService(AccountRepository accountRepository) {
            return new RollbackProbeService(accountRepository);
        }
    }

    static class RollbackProbeService {

        private final AccountRepository accountRepository;

        RollbackProbeService(AccountRepository accountRepository) {
            this.accountRepository = accountRepository;
        }

        @Transactional(rollbackFor = Exception.class)
        public void debitCreditThenThrow(Long senderId, Long receiverId, BigDecimal amount) {
            Account sender = accountRepository.findById(senderId).orElseThrow();
            Account receiver = accountRepository.findById(receiverId).orElseThrow();
            sender.setBalance(sender.getBalance().subtract(amount));
            receiver.setBalance(receiver.getBalance().add(amount));
            accountRepository.save(sender);
            accountRepository.saveAndFlush(receiver);
            throw new IllegalStateException("Simulated downstream failure after both balances changed");
        }
    }
}
