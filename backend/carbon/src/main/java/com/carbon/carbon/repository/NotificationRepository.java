package com.carbon.carbon.repository;

import com.carbon.carbon.entity.Notification;
import com.carbon.carbon.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserOrderByCreatedAtDesc(User user);
    List<Notification> findByUserAndIsReadOrderByCreatedAtDesc(User user, boolean isRead);
    
    long countByUserAndIsRead(User user, boolean isRead);
}
