package com.enterprise.ems.repository;

import com.enterprise.ems.entity.ActualEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ActualEntryRepository extends JpaRepository<ActualEntry, Long> {
    List<ActualEntry> findByProjectId(Long projectId);

    List<ActualEntry> findByDateBetween(LocalDate start, LocalDate end);

    @Modifying
    @Query("delete from ActualEntry e where e.projectId = :projectId")
    void deleteByProjectId(@Param("projectId") Long projectId);
}
