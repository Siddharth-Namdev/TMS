package com.aegiscapital.tms.repository;

import com.aegiscapital.tms.entity.Account;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    Optional<Account> findByIdAndUserId(Long id, Long userId);

    List<Account> findByUserIdOrderByCreatedAtDesc(Long userId);

    boolean existsByAccountNumber(String accountNumber);
}
