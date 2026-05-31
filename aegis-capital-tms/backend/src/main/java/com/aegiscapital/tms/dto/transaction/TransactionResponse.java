package com.aegiscapital.tms.dto.transaction;

import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.entity.Transaction;
import com.aegiscapital.tms.enums.TransactionStatus;
import com.aegiscapital.tms.enums.TransactionType;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionResponse {

    private Long id;
    private String transactionReference;
    private TransactionType type;
    private TransactionStatus status;
    private BigDecimal amount;
    private Long senderAccountId;
    private String senderMaskedAccountNumber;
    private Long receiverAccountId;
    private String receiverMaskedAccountNumber;
    private String senderName;
    private String receiverName;
    private String failureReason;
    private String description;
    private Instant createdAt;

    public static TransactionResponse from(Transaction transaction) {
        Account sender = transaction.getSenderAccount();
        Account receiver = transaction.getReceiverAccount();
        return TransactionResponse.builder()
                .id(transaction.getId())
                .transactionReference(transaction.getTransactionReference())
                .type(transaction.getType())
                .status(transaction.getStatus())
                .amount(transaction.getAmount())
                .senderAccountId(sender == null ? null : sender.getId())
                .senderMaskedAccountNumber(sender == null ? null : mask(sender.getAccountNumber()))
                .receiverAccountId(receiver == null ? null : receiver.getId())
                .receiverMaskedAccountNumber(receiver == null ? null : mask(receiver.getAccountNumber()))
                .senderName(transaction.getSenderName())
                .receiverName(transaction.getReceiverName())
                .failureReason(transaction.getFailureReason())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }

    private static String mask(String accountNumber) {
        if (accountNumber == null || accountNumber.length() <= 4) {
            return "****";
        }
        return "*".repeat(accountNumber.length() - 4) + accountNumber.substring(accountNumber.length() - 4);
    }
}
