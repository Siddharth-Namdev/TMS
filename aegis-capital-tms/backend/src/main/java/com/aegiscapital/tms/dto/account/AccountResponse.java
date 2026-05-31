package com.aegiscapital.tms.dto.account;

import com.aegiscapital.tms.entity.Account;
import com.aegiscapital.tms.enums.AccountStatus;
import com.aegiscapital.tms.enums.AccountType;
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
public class AccountResponse {

    private Long id;
    private String accountNumber;
    private AccountType accountType;
    private AccountStatus status;
    private BigDecimal balance;
    private Long version;
    private Instant createdAt;

    public static AccountResponse from(Account account) {
        return AccountResponse.builder()
                .id(account.getId())
                .accountNumber(account.getAccountNumber())
                .accountType(account.getAccountType())
                .status(account.getStatus())
                .balance(account.getBalance())
                .version(account.getVersion())
                .createdAt(account.getCreatedAt())
                .build();
    }
}
