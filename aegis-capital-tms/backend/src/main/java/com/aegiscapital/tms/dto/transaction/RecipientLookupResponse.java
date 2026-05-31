package com.aegiscapital.tms.dto.transaction;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecipientLookupResponse {

    private String accountHolderName;
    private String maskedAccountNumber;
    private String accountType;
}
