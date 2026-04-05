package com.enterprise.ems.dto;

import java.util.List;

public record ResourceUtilizationDto(
        List<PersonMonthUtil> personMonthTable,
        List<HeatCell> heatmap,
        List<PersonLoad> overload,
        List<PersonLoad> underutilized,
        List<PersonLoad> unassigned
) {
    public record PersonMonthUtil(Long personId, String personName, String month, double utilizationPercent, String band) {
    }

    public record HeatCell(Long personId, String personName, String period, double utilizationPercent) {
    }

    public record PersonLoad(Long personId, String personName, Double utilizationPercent, String reason) {
    }
}
