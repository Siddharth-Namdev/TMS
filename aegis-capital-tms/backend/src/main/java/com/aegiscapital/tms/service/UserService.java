package com.aegiscapital.tms.service;

import com.aegiscapital.tms.dto.user.UserProfileResponse;
import com.aegiscapital.tms.exception.ResourceNotFoundException;
import com.aegiscapital.tms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long userId) {
        return userRepository.findById(userId)
                .map(UserProfileResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found"));
    }
}
