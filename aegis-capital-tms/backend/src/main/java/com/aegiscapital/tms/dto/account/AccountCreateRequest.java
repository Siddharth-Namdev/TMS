package com.aegiscapital.tms.dto.account;

import com.aegiscapital.tms.enums.AccountType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountCreateRequest {

    @NotNull
    private AccountType accountType;

    @NotNull
    @Pattern(regexp = "^[0-9]{4}$", message = "Transaction PIN must be exactly 4 digits")
    private String transactionPin;

    @NotNull
    @Pattern(regexp = "^[0-9]{4}$", message = "Confirm transaction PIN must be exactly 4 digits")
    private String confirmTransactionPin;
}
