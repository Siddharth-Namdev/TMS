package com.aegiscapital.tms.service;

import com.aegiscapital.tms.dto.auth.AuthResponse;
import com.aegiscapital.tms.dto.auth.LoginRequest;
import com.aegiscapital.tms.dto.auth.SignupRequest;
import com.aegiscapital.tms.dto.user.UserProfileResponse;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AuditEventType;
import com.aegiscapital.tms.exception.BadRequestException;
import com.aegiscapital.tms.exception.ConflictException;
import com.aegiscapital.tms.repository.UserRepository;
import com.aegiscapital.tms.security.JwtService;
import com.aegiscapital.tms.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuditLogService auditLogService;

    @Transactional
    public AuthResponse signup(SignupRequest request, String ipAddress) {
        String email = request.getEmail().trim().toLowerCase();
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match");
        }
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("An account already exists for this email");
        }

        User user = userRepository.save(User.builder()
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .mobileNumber(request.getMobileNumber().trim())
                .build());

        auditLogService.record(user.getId(), AuditEventType.USER_REGISTRATION, "User registered successfully", ipAddress);
        return authResponse(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        String email = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                email,
                request.getPassword()
        ));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));
        auditLogService.record(user.getId(), AuditEventType.USER_LOGIN, "User logged in successfully", ipAddress);
        return authResponse(user);
    }

    public void logout(Long userId, String ipAddress) {
        if (userId != null) {
            auditLogService.record(userId, AuditEventType.USER_LOGOUT, "User logged out", ipAddress);
        }
    }

    private AuthResponse authResponse(User user) {
        UserPrincipal principal = UserPrincipal.from(user);
        return AuthResponse.builder()
                .token(jwtService.generateToken(principal))
                .user(UserProfileResponse.from(user))
                .build();
    }
}
