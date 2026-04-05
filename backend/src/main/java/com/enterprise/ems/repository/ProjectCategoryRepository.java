package com.enterprise.ems.repository;

import com.enterprise.ems.entity.ProjectCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectCategoryRepository extends JpaRepository<ProjectCategory, Long> {
    Page<ProjectCategory> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
