package com.aegiscapital.tms.dto.user;

import com.aegiscapital.tms.dto.account.AccountResponse;
import com.aegiscapital.tms.entity.User;
import java.time.Instant;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfileResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String mobileNumber;
    private Instant createdAt;
    private List<AccountResponse> accounts;

    public static UserProfileResponse from(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .mobileNumber(user.getMobileNumber())
                .createdAt(user.getCreatedAt())
                .accounts(user.getAccounts().stream().map(AccountResponse::from).toList())
                .build();
    }
}
