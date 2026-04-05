package com.enterprise.ems.dto;

import java.time.LocalDate;

public record ProjectListItemDto(
        Long id,
        String code,
        String name,
        Long customerId,
        String customerName,
        Long ownerId,
        String ownerName,
        Long departmentId,
        String departmentName,
        String projectStatus,
        Long caseStatusId,
        String caseStatusName,
        LocalDate startDate,
        LocalDate endDate,
        boolean favorited
) {
}
