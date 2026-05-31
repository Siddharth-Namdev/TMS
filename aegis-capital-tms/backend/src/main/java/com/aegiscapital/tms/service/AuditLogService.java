package com.aegiscapital.tms.service;

import com.aegiscapital.tms.entity.AuditLog;
import com.aegiscapital.tms.entity.User;
import com.aegiscapital.tms.enums.AuditEventType;
import com.aegiscapital.tms.repository.AuditLogRepository;
import com.aegiscapital.tms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public void record(Long userId, AuditEventType eventType, String message, String ipAddress) {
        save(userId, eventType, message, ipAddress);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordRequiresNew(Long userId, AuditEventType eventType, String message, String ipAddress) {
        save(userId, eventType, message, ipAddress);
    }

    private void save(Long userId, AuditEventType eventType, String message, String ipAddress) {
        User user = userId == null ? null : userRepository.getReferenceById(userId);
        auditLogRepository.save(AuditLog.builder()
                .user(user)
                .eventType(eventType)
                .message(message)
                .ipAddress(ipAddress)
                .build());
    }
}
