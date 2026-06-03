package com.aegiscapital.tms.dto.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountBalanceRequest {

    @NotBlank
    @Pattern(regexp = "^[0-9]{4}$", message = "Transaction PIN must be exactly 4 digits")
    private String transactionPin;
}
