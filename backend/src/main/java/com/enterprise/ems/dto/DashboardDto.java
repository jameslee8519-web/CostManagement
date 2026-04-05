package com.enterprise.ems.dto;

import java.util.List;
import java.util.Map;

public record DashboardDto(
        Kpi kpi,
        List<NameValue> projectStatusPie,
        List<NameValue> monthlyActualBars,
        List<NameValue> utilizationTrend,
        List<NameValue> departmentLoadBars
) {
    public record Kpi(long projectTotal, long activeCaseCount, double avgUtilizationPercent, long overloadPersonCount) {
    }

    public record NameValue(String name, double value) {
    }
}
