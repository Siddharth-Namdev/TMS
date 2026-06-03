package com.aegiscapital.tms.controller;

import com.aegiscapital.tms.dto.account.AccountBalanceRequest;
import com.aegiscapital.tms.dto.account.AccountBalanceResponse;
import com.aegiscapital.tms.dto.account.AccountCreateRequest;
import com.aegiscapital.tms.dto.account.AccountResponse;
import com.aegiscapital.tms.dto.common.ApiResponse;
import com.aegiscapital.tms.security.UserPrincipal;
import com.aegiscapital.tms.service.AccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@Tag(name = "Accounts", description = "Bank account management APIs")
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    @Operation(summary = "List accounts for the logged-in user")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Accounts returned")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> accounts(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Accounts loaded", accountService.getAccounts(principal.getId())));
    }

    @PostMapping
    @Operation(summary = "Create a new SAVINGS or CURRENT account")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Account created")
    public ResponseEntity<ApiResponse<AccountResponse>> create(@AuthenticationPrincipal UserPrincipal principal,
                                                               @Valid @RequestBody AccountCreateRequest request,
                                                               HttpServletRequest httpRequest) {
        AccountResponse response = accountService.createAccount(principal.getId(), request, clientIp(httpRequest));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Account created", response));
    }

    @PostMapping("/{accountId}/balance")
    @Operation(summary = "Verify account PIN before returning one account balance")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Account balance returned")
    public ResponseEntity<ApiResponse<AccountBalanceResponse>> balance(@AuthenticationPrincipal UserPrincipal principal,
                                                                       @PathVariable Long accountId,
                                                                       @Valid @RequestBody AccountBalanceRequest request,
                                                                       HttpServletRequest httpRequest) {
        AccountBalanceResponse response = accountService.getBalance(
                principal.getId(), accountId, request, clientIp(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok("Account balance verified", response));
    }

    private String clientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
