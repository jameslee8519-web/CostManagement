package com.enterprise.ems.repository;

import com.enterprise.ems.entity.NoticeRead;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoticeReadRepository extends JpaRepository<NoticeRead, Long> {
    boolean existsByNoticeIdAndUserId(Long noticeId, Long userId);

    List<NoticeRead> findByUserId(Long userId);
}
