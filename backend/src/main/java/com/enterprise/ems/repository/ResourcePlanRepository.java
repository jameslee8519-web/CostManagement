package com.enterprise.ems.repository;

import com.enterprise.ems.entity.ResourcePlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResourcePlanRepository extends JpaRepository<ResourcePlan, Long> {
    List<ResourcePlan> findByProjectId(Long projectId);

    List<ResourcePlan> findByMonth(String month);

    void deleteByProjectId(Long projectId);
}
