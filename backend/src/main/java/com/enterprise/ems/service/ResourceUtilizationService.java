package com.enterprise.ems.service;

import com.enterprise.ems.dto.ResourceUtilizationDto;
import com.enterprise.ems.entity.Person;
import com.enterprise.ems.entity.ResourcePlan;
import com.enterprise.ems.repository.PersonRepository;
import com.enterprise.ems.repository.ResourcePlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResourceUtilizationService {

    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyy-MM");

    private final ResourcePlanRepository resourcePlanRepository;
    private final PersonRepository personRepository;

    @Transactional(readOnly = true)
    public ResourceUtilizationDto build(String month, Long departmentId, Long personId) {
        String m = (month == null || month.isBlank()) ? YearMonth.now().format(YM) : month;

        List<Person> persons = personRepository.findAll().stream()
                .filter(p -> departmentId == null || Objects.equals(departmentId, p.getDepartmentId()))
                .filter(p -> personId == null || Objects.equals(personId, p.getId()))
                .toList();

        Set<Long> personIdSet = persons.stream().map(Person::getId).collect(Collectors.toSet());
        List<ResourcePlan> plans = resourcePlanRepository.findByMonth(m).stream()
                .filter(r -> personIdSet.contains(r.getPersonId()))
                .toList();

        Map<Long, Double> utilByPerson = plans.stream()
                .collect(Collectors.groupingBy(ResourcePlan::getPersonId,
                        Collectors.summingDouble(r -> r.getUtilization() == null ? 0 : r.getUtilization())));

        List<ResourceUtilizationDto.PersonMonthUtil> table = persons.stream().map(p -> {
            double u = utilByPerson.getOrDefault(p.getId(), 0.0);
            String band = u > 100 ? "overload" : u < 40 && u > 0 ? "low" : u == 0 ? "none" : "normal";
            return new ResourceUtilizationDto.PersonMonthUtil(p.getId(), p.getName(), m, Math.round(u * 10) / 10.0, band);
        }).sorted(Comparator.comparing(ResourceUtilizationDto.PersonMonthUtil::personName)).toList();

        List<ResourceUtilizationDto.HeatCell> heat = new ArrayList<>();
        YearMonth ym = YearMonth.parse(m);
        for (int i = -2; i <= 2; i++) {
            String key = ym.plusMonths(i).format(YM);
            Map<Long, Double> umap = resourcePlanRepository.findByMonth(key).stream()
                    .filter(r -> personIdSet.contains(r.getPersonId()))
                    .collect(Collectors.groupingBy(ResourcePlan::getPersonId,
                            Collectors.summingDouble(r -> r.getUtilization() == null ? 0 : r.getUtilization())));
            for (Person p : persons) {
                double u = umap.getOrDefault(p.getId(), 0.0);
                heat.add(new ResourceUtilizationDto.HeatCell(p.getId(), p.getName(), key, Math.round(u * 10) / 10.0));
            }
        }

        List<ResourceUtilizationDto.PersonLoad> overload = table.stream()
                .filter(t -> t.utilizationPercent() > 100)
                .map(t -> new ResourceUtilizationDto.PersonLoad(t.personId(), t.personName(), t.utilizationPercent(), "稼働率が100%を超過"))
                .toList();
        List<ResourceUtilizationDto.PersonLoad> low = table.stream()
                .filter(t -> t.utilizationPercent() > 0 && t.utilizationPercent() < 40)
                .map(t -> new ResourceUtilizationDto.PersonLoad(t.personId(), t.personName(), t.utilizationPercent(), "稼働率が40%未満"))
                .toList();

        Set<Long> assigned = plans.stream().map(ResourcePlan::getPersonId).collect(Collectors.toSet());
        List<ResourceUtilizationDto.PersonLoad> unassigned = persons.stream()
                .filter(p -> !assigned.contains(p.getId()))
                .map(p -> new ResourceUtilizationDto.PersonLoad(p.getId(), p.getName(), 0.0, "当月の計画行が未登録"))
                .toList();

        return new ResourceUtilizationDto(table, heat, overload, low, unassigned);
    }
}
