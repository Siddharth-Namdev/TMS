package com.aegiscapital.tms.repository;

import com.aegiscapital.tms.entity.Transaction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("""
            select distinct t
            from BankTransaction t
            left join t.senderAccount sender
            left join sender.user senderUser
            left join t.receiverAccount receiver
            left join receiver.user receiverUser
            where senderUser.id = :userId or receiverUser.id = :userId
            order by t.createdAt desc
            """)
    List<Transaction> findHistoryForUser(@Param("userId") Long userId);
}
