package com.aegiscapital.tms.dto.account;

import com.aegiscapital.tms.enums.AccountType;
import jakarta.validation.constraints.NotBlank;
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

    @NotBlank
    @Pattern(regexp = "^[0-9]{10}$", message = "Account number must be exactly 10 digits")
    private String accountNumber;

    @NotNull
    private AccountType accountType;

    @NotNull
    @Pattern(regexp = "^[0-9]{4}$", message = "Transaction PIN must be exactly 4 digits")
    private String transactionPin;

    @NotNull
    @Pattern(regexp = "^[0-9]{4}$", message = "Confirm transaction PIN must be exactly 4 digits")
    private String confirmTransactionPin;
}
