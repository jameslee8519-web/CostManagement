package com.enterprise.ems.repository;

import com.enterprise.ems.entity.Person;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PersonRepository extends JpaRepository<Person, Long> {
    List<Person> findByDepartmentId(Long departmentId);

    Page<Person> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
