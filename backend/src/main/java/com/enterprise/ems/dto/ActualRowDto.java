package com.enterprise.ems.dto;

import java.time.LocalDate;

public record ActualRowDto(
        Long id,
        LocalDate date,
        Long personId,
        String personName,
        Long projectId,
        String projectName,
        Double hours,
        String phase,
        String status,
        String notes
) {
}
