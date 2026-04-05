package com.enterprise.ems.service;

import com.enterprise.ems.dto.DashboardDto;
import com.enterprise.ems.entity.*;
import com.enterprise.ems.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyy-MM");

    private final ProjectRepository projectRepository;
    private final ResourcePlanRepository resourcePlanRepository;
    private final ActualEntryRepository actualEntryRepository;
    private final PersonRepository personRepository;
    private final DepartmentRepository departmentRepository;

    @Transactional(readOnly = true)
    public DashboardDto summary(String month, Long departmentId, String projectStatus) {
        String m = (month == null || month.isBlank()) ? YearMonth.now().format(YM) : month;

        List<Project> projects = projectRepository.findAll().stream()
                .filter(p -> projectStatus == null || projectStatus.isBlank() || projectStatus.equals(p.getProjectStatus()))
                .filter(p -> departmentId == null || Objects.equals(departmentId, p.getDepartmentId()))
                .toList();

        long projectTotal = projects.size();
        long activeCaseCount = projects.stream().filter(p -> "進行中".equals(p.getProjectStatus())).count();

        Set<Long> projectIds = projects.stream().map(Project::getId).collect(Collectors.toSet());
        List<ResourcePlan> plansForMonth = resourcePlanRepository.findByMonth(m).stream()
                .filter(r -> projectIds.contains(r.getProjectId()))
                .filter(r -> departmentId == null || personInDept(r.getPersonId(), departmentId))
                .toList();

        double avgUtil = plansForMonth.stream()
                .map(ResourcePlan::getUtilization)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .average().orElse(0);
        long overload = plansForMonth.stream()
                .filter(r -> r.getUtilization() != null && r.getUtilization() > 100)
                .map(ResourcePlan::getPersonId)
                .distinct()
                .count();

        Map<String, Long> statusCount = projects.stream()
                .collect(Collectors.groupingBy(p -> p.getProjectStatus() == null ? "未設定" : p.getProjectStatus(), Collectors.counting()));
        List<DashboardDto.NameValue> pie = statusCount.entrySet().stream()
                .map(e -> new DashboardDto.NameValue(e.getKey(), e.getValue().doubleValue()))
                .toList();

        List<DashboardDto.NameValue> monthlyActuals = last6MonthsActualBars(projectIds);
        List<DashboardDto.NameValue> utilTrend = utilizationTrend(projectIds, departmentId);
        List<DashboardDto.NameValue> deptLoad = departmentLoadBars(m, projectIds);

        return new DashboardDto(
                new DashboardDto.Kpi(projectTotal, activeCaseCount, Math.round(avgUtil * 10) / 10.0, overload),
                pie,
                monthlyActuals,
                utilTrend,
                deptLoad
        );
    }

    private boolean personInDept(Long personId, Long departmentId) {
        return personRepository.findById(personId)
                .map(p -> Objects.equals(p.getDepartmentId(), departmentId))
                .orElse(false);
    }

    private List<DashboardDto.NameValue> last6MonthsActualBars(Set<Long> projectIds) {
        YearMonth end = YearMonth.now();
        List<DashboardDto.NameValue> out = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = end.minusMonths(i);
            LocalDate s = ym.atDay(1);
            LocalDate e = ym.atEndOfMonth();
            double sum = actualEntryRepository.findAll().stream()
                    .filter(a -> projectIds.contains(a.getProjectId()))
                    .filter(a -> !a.getDate().isBefore(s) && !a.getDate().isAfter(e))
                    .mapToDouble(ActualEntry::getHours)
                    .sum();
            out.add(new DashboardDto.NameValue(ym.format(YM), sum));
        }
        return out;
    }

    private List<DashboardDto.NameValue> utilizationTrend(Set<Long> projectIds, Long departmentId) {
        YearMonth end = YearMonth.now();
        List<DashboardDto.NameValue> out = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = end.minusMonths(i);
            String key = ym.format(YM);
            List<ResourcePlan> list = resourcePlanRepository.findByMonth(key).stream()
                    .filter(r -> projectIds.contains(r.getProjectId()))
                    .filter(r -> departmentId == null || personInDept(r.getPersonId(), departmentId))
                    .toList();
            double avg = list.stream().map(ResourcePlan::getUtilization).filter(Objects::nonNull).mapToDouble(Double::doubleValue).average().orElse(0);
            out.add(new DashboardDto.NameValue(key, Math.round(avg * 10) / 10.0));
        }
        return out;
    }

    private List<DashboardDto.NameValue> departmentLoadBars(String month, Set<Long> projectIds) {
        Map<Long, String> deptNames = departmentRepository.findAll().stream().collect(Collectors.toMap(Department::getId, Department::getName));
        Map<Long, Double> load = new HashMap<>();
        for (ResourcePlan r : resourcePlanRepository.findByMonth(month)) {
            if (!projectIds.contains(r.getProjectId())) continue;
            personRepository.findById(r.getPersonId()).ifPresent(p -> {
                Long did = p.getDepartmentId();
                if (did == null) return;
                load.merge(did, r.getPlannedHours() == null ? 0 : r.getPlannedHours(), Double::sum);
            });
        }
        return load.entrySet().stream()
                .sorted((a, b) -> Double.compare(b.getValue(), a.getValue()))
                .map(e -> new DashboardDto.NameValue(deptNames.getOrDefault(e.getKey(), "部署" + e.getKey()), e.getValue()))
                .toList();
    }
}
