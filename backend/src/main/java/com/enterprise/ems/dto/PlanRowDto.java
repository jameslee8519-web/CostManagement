package com.enterprise.ems.dto;

public record PlanRowDto(
        Long id,
        Long projectId,
        String month,
        Long personId,
        String personName,
        String role,
        Double plannedHours,
        Double utilization,
        String notes
) {
}
