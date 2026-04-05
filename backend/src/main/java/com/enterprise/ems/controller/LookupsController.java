package com.enterprise.ems.controller;

import com.enterprise.ems.entity.*;
import com.enterprise.ems.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lookups")
@RequiredArgsConstructor
public class LookupsController {

    private final DepartmentRepository departmentRepository;
    private final CustomerRepository customerRepository;
    private final PersonRepository personRepository;
    private final ProjectCategoryRepository projectCategoryRepository;
    private final CaseStatusMasterRepository caseStatusMasterRepository;

    @GetMapping
    public Map<String, Object> all() {
        return Map.of(
                "departments", departmentRepository.findAll(),
                "customers", customerRepository.findAll(),
                "persons", personRepository.findAll(),
                "projectCategories", projectCategoryRepository.findAll(),
                "caseStatuses", caseStatusMasterRepository.findAll(),
                "projectStatuses", List.of("計画中", "進行中", "完了", "保留")
        );
    }
}
