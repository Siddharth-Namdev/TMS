package com.aegiscapital.tms.service;

import com.aegiscapital.tms.dto.user.UserProfileUpdateRequest;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.dto.user.UserProfileResponse;
import com.aegiscapital.tms.exception.BadRequestException;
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

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UserProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found"));

        String firstName = request.getFirstName().trim();
        String lastName = request.getLastName().trim();
        String mobileNumber = request.getMobileNumber().trim();

        if (firstName.isBlank() || lastName.isBlank()) {
            throw new BadRequestException("First name and last name are required");
        }
        if (!mobileNumber.matches("^[0-9]{10}$")) {
            throw new BadRequestException("Mobile number must be exactly 10 digits");
        }

        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setMobileNumber(mobileNumber);
        return UserProfileResponse.from(userRepository.save(user));
    }
}
