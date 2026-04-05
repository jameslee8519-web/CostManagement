package com.enterprise.ems.controller;

import com.enterprise.ems.dto.PageResponse;
import com.enterprise.ems.dto.PlanRowDto;
import com.enterprise.ems.entity.Person;
import com.enterprise.ems.entity.ResourcePlan;
import com.enterprise.ems.repository.PersonRepository;
import com.enterprise.ems.repository.ResourcePlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
public class PlanController {

    private final ResourcePlanRepository resourcePlanRepository;
    private final PersonRepository personRepository;

    @GetMapping
    public PageResponse<PlanRowDto> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Long departmentId
    ) {
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        Map<Long, Long> personDept = personRepository.findAll().stream()
                .collect(Collectors.toMap(Person::getId, p -> p.getDepartmentId() == null ? -1L : p.getDepartmentId()));

        List<PlanRowDto> all = resourcePlanRepository.findAll().stream()
                .filter(r -> projectId == null || Objects.equals(projectId, r.getProjectId()))
                .filter(r -> month == null || month.isBlank() || Objects.equals(month, r.getMonth()))
                .filter(r -> departmentId == null || Objects.equals(personDept.getOrDefault(r.getPersonId(), -1L), departmentId))
                .sorted(Comparator.comparing(ResourcePlan::getMonth).reversed().thenComparing(ResourcePlan::getId))
                .map(r -> new PlanRowDto(r.getId(), r.getProjectId(), r.getMonth(), r.getPersonId(),
                        pers.getOrDefault(r.getPersonId(), ""), r.getRole(), r.getPlannedHours(), r.getUtilization(), r.getNotes()))
                .toList();

        int total = all.size();
        int from = Math.min(page * size, total);
        int to = Math.min(from + size, total);
        List<PlanRowDto> slice = from >= total ? List.of() : all.subList(from, to);
        int totalPages = size == 0 ? 0 : (int) Math.ceil(total / (double) size);
        return new PageResponse<>(slice, page, size, total, totalPages);
    }

    @GetMapping("/{id}")
    public PlanRowDto get(@PathVariable Long id) {
        ResourcePlan r = resourcePlanRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        return new PlanRowDto(r.getId(), r.getProjectId(), r.getMonth(), r.getPersonId(),
                pers.getOrDefault(r.getPersonId(), ""), r.getRole(), r.getPlannedHours(), r.getUtilization(), r.getNotes());
    }

    @PostMapping
    public ResourcePlan create(@RequestBody ResourcePlan body) {
        body.setId(null);
        return resourcePlanRepository.save(body);
    }

    @PutMapping("/{id}")
    public ResourcePlan update(@PathVariable Long id, @RequestBody ResourcePlan body) {
        resourcePlanRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        body.setId(id);
        return resourcePlanRepository.save(body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        resourcePlanRepository.deleteById(id);
    }
}
