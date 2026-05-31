package com.aegiscapital.tms.service;

import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.Transaction;
import com.aegiscapital.tms.enums.TransactionStatus;
import com.aegiscapital.tms.enums.TransactionType;
import com.aegiscapital.tms.repository.AccountRepository;
import com.aegiscapital.tms.repository.TransactionRepository;
import java.math.BigDecimal;
import java.util.Locale;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransactionLogService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Transaction recordFailed(TransactionType type,
                                    BigDecimal amount,
                                    Long senderAccountId,
                                    Long receiverAccountId,
                                    String senderName,
                                    String receiverName,
                                    String reason) {
        Account sender = senderAccountId == null ? null : accountRepository.getReferenceById(senderAccountId);
        Account receiver = receiverAccountId == null ? null : accountRepository.getReferenceById(receiverAccountId);
        return transactionRepository.save(Transaction.builder()
                .transactionReference(newReference())
                .type(type)
                .status(TransactionStatus.FAILED)
                .amount(amount)
                .senderAccount(sender)
                .receiverAccount(receiver)
                .senderName(senderName)
                .receiverName(receiverName)
                .failureReason(reason)
                .description(reason)
                .build());
    }

    public String newReference() {
        return "TXN-" + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 24)
                .toUpperCase(Locale.ROOT);
    }
}
