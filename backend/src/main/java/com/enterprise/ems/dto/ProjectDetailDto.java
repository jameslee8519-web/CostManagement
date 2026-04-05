package com.enterprise.ems.dto;

import java.time.LocalDate;
import java.util.List;

public record ProjectDetailDto(
        Long id,
        String code,
        String name,
        Long customerId,
        String customerName,
        Long ownerId,
        String ownerName,
        Long departmentId,
        String departmentName,
        Long categoryId,
        String categoryName,
        Long caseStatusId,
        String caseStatusName,
        LocalDate startDate,
        LocalDate endDate,
        String projectStatus,
        String notes,
        boolean favorited,
        List<PlanRowDto> plans,
        List<ActualRowDto> actuals
) {
}
