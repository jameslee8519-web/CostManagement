package com.enterprise.ems.repository;

import com.enterprise.ems.entity.CaseStatusMaster;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseStatusMasterRepository extends JpaRepository<CaseStatusMaster, Long> {
    Page<CaseStatusMaster> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
