package com.aegiscapital.tms.controller;

import com.aegiscapital.tms.dto.common.ApiResponse;
import com.aegiscapital.tms.dto.transaction.DepositRequest;
import com.aegiscapital.tms.dto.transaction.RecipientLookupResponse;
import com.aegiscapital.tms.dto.transaction.TransactionResponse;
import com.aegiscapital.tms.dto.transaction.TransferRequest;
import com.aegiscapital.tms.dto.transaction.WithdrawRequest;
import com.aegiscapital.tms.security.UserPrincipal;
import com.aegiscapital.tms.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions", description = "Financial operation and transaction history APIs")
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/deposit")
    @Operation(summary = "Deposit money after transaction PIN validation")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Deposit completed")
    public ResponseEntity<ApiResponse<TransactionResponse>> deposit(@AuthenticationPrincipal UserPrincipal principal,
                                                                    @Valid @RequestBody DepositRequest request,
                                                                    HttpServletRequest httpRequest) {
        TransactionResponse response = transactionService.deposit(principal.getId(), request, clientIp(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok("Deposit completed", response));
    }

    @PostMapping("/withdraw")
    @Operation(summary = "Withdraw money after transaction PIN validation")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Withdrawal completed")
    public ResponseEntity<ApiResponse<TransactionResponse>> withdraw(@AuthenticationPrincipal UserPrincipal principal,
                                                                     @Valid @RequestBody WithdrawRequest request,
                                                                     HttpServletRequest httpRequest) {
        TransactionResponse response = transactionService.withdraw(principal.getId(), request, clientIp(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok("Withdrawal completed", response));
    }

    @PostMapping("/transfer")
    @Operation(summary = "Transfer funds atomically between accounts")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transfer completed")
    public ResponseEntity<ApiResponse<TransactionResponse>> transfer(@AuthenticationPrincipal UserPrincipal principal,
                                                                     @Valid @RequestBody TransferRequest request,
                                                                     HttpServletRequest httpRequest) {
        TransactionResponse response = transactionService.transfer(principal.getId(), request, clientIp(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok("Transfer completed", response));
    }

    @GetMapping("/recipient/{accountNumber}")
    @Operation(summary = "Look up recipient holder name and masked account number")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Recipient returned")
    public ResponseEntity<ApiResponse<RecipientLookupResponse>> recipient(@AuthenticationPrincipal UserPrincipal principal,
                                                                          @PathVariable String accountNumber,
                                                                          HttpServletRequest httpRequest) {
        RecipientLookupResponse response = transactionService.lookupRecipient(
                principal.getId(), accountNumber, clientIp(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok("Recipient verified", response));
    }

    @GetMapping("/history")
    @Operation(summary = "List successful and failed transactions involving the logged-in user")
    @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Transaction history returned")
    public ResponseEntity<ApiResponse<List<TransactionResponse>>> history(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Transaction history loaded",
                transactionService.getHistory(principal.getId())));
    }

    private String clientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
