package com.enterprise.ems.service;

import com.enterprise.ems.dto.*;
import com.enterprise.ems.entity.*;
import com.enterprise.ems.repository.*;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final CustomerRepository customerRepository;
    private final PersonRepository personRepository;
    private final DepartmentRepository departmentRepository;
    private final ProjectCategoryRepository categoryRepository;
    private final CaseStatusMasterRepository caseStatusRepository;
    private final ResourcePlanRepository resourcePlanRepository;
    private final ActualEntryRepository actualEntryRepository;
    private final FavoriteRepository favoriteRepository;

    @Transactional(readOnly = true)
    public PageResponse<ProjectListItemDto> list(
            int page, int size,
            String name, Long customerId, String projectStatus, Long ownerId, Long departmentId
    ) {
        Specification<Project> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (name != null && !name.isBlank()) {
                ps.add(cb.like(cb.lower(root.get("name")), "%" + name.toLowerCase(Locale.ROOT) + "%"));
            }
            if (customerId != null) ps.add(cb.equal(root.get("customerId"), customerId));
            if (projectStatus != null && !projectStatus.isBlank()) {
                ps.add(cb.equal(root.get("projectStatus"), projectStatus));
            }
            if (ownerId != null) ps.add(cb.equal(root.get("ownerId"), ownerId));
            if (departmentId != null) ps.add(cb.equal(root.get("departmentId"), departmentId));
            return cb.and(ps.toArray(Predicate[]::new));
        };
        Page<Project> p = projectRepository.findAll(spec, PageRequest.of(page, size));
        Set<Long> favIds = favoriteRepository.findByUserId(DemoUser.ID).stream()
                .map(Favorite::getProjectId)
                .collect(Collectors.toSet());
        Map<Long, String> cust = customerRepository.findAll().stream().collect(Collectors.toMap(Customer::getId, Customer::getName));
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        Map<Long, String> dept = departmentRepository.findAll().stream().collect(Collectors.toMap(Department::getId, Department::getName));
        Map<Long, String> cs = caseStatusRepository.findAll().stream().collect(Collectors.toMap(CaseStatusMaster::getId, CaseStatusMaster::getName));
        List<ProjectListItemDto> content = p.getContent().stream().map(pr -> new ProjectListItemDto(
                pr.getId(), pr.getCode(), pr.getName(),
                pr.getCustomerId(), cust.getOrDefault(pr.getCustomerId(), ""),
                pr.getOwnerId(), pers.getOrDefault(pr.getOwnerId(), ""),
                pr.getDepartmentId(), dept.getOrDefault(pr.getDepartmentId(), ""),
                pr.getProjectStatus(),
                pr.getCaseStatusId(), cs.getOrDefault(pr.getCaseStatusId(), ""),
                pr.getStartDate(), pr.getEndDate(),
                favIds.contains(pr.getId())
        )).toList();
        return new PageResponse<>(content, p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages());
    }

    @Transactional(readOnly = true)
    public List<ProjectListItemDto> listFavorites() {
        Set<Long> favIds = favoriteRepository.findByUserId(DemoUser.ID).stream()
                .map(Favorite::getProjectId)
                .collect(Collectors.toSet());
        if (favIds.isEmpty()) {
            return List.of();
        }
        Map<Long, String> cust = customerRepository.findAll().stream().collect(Collectors.toMap(Customer::getId, Customer::getName));
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        Map<Long, String> dept = departmentRepository.findAll().stream().collect(Collectors.toMap(Department::getId, Department::getName));
        Map<Long, String> cs = caseStatusRepository.findAll().stream().collect(Collectors.toMap(CaseStatusMaster::getId, CaseStatusMaster::getName));
        return projectRepository.findAllById(favIds).stream()
                .sorted(java.util.Comparator.comparing(Project::getName, java.util.Comparator.nullsLast(String::compareTo)))
                .map(pr -> new ProjectListItemDto(
                        pr.getId(), pr.getCode(), pr.getName(),
                        pr.getCustomerId(), cust.getOrDefault(pr.getCustomerId(), ""),
                        pr.getOwnerId(), pers.getOrDefault(pr.getOwnerId(), ""),
                        pr.getDepartmentId(), dept.getOrDefault(pr.getDepartmentId(), ""),
                        pr.getProjectStatus(),
                        pr.getCaseStatusId(), cs.getOrDefault(pr.getCaseStatusId(), ""),
                        pr.getStartDate(), pr.getEndDate(),
                        true
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectDetailDto get(Long id) {
        Project pr = projectRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        boolean fav = favoriteRepository.findByUserIdAndProjectId(DemoUser.ID, id).isPresent();
        Map<Long, String> cust = customerRepository.findAll().stream().collect(Collectors.toMap(Customer::getId, Customer::getName));
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        Map<Long, String> dept = departmentRepository.findAll().stream().collect(Collectors.toMap(Department::getId, Department::getName));
        Map<Long, String> cat = categoryRepository.findAll().stream().collect(Collectors.toMap(ProjectCategory::getId, ProjectCategory::getName));
        Map<Long, String> cs = caseStatusRepository.findAll().stream().collect(Collectors.toMap(CaseStatusMaster::getId, CaseStatusMaster::getName));
        Map<Long, String> projNames = projectRepository.findAll().stream().collect(Collectors.toMap(Project::getId, Project::getName));

        List<PlanRowDto> plans = resourcePlanRepository.findByProjectId(id).stream()
                .map(r -> new PlanRowDto(r.getId(), r.getProjectId(), r.getMonth(), r.getPersonId(),
                        pers.getOrDefault(r.getPersonId(), ""), r.getRole(), r.getPlannedHours(), r.getUtilization(), r.getNotes()))
                .toList();
        List<ActualRowDto> actuals = actualEntryRepository.findByProjectId(id).stream()
                .map(a -> new ActualRowDto(a.getId(), a.getDate(), a.getPersonId(), pers.getOrDefault(a.getPersonId(), ""),
                        a.getProjectId(), projNames.getOrDefault(a.getProjectId(), ""), a.getHours(), a.getPhase(), a.getStatus(), a.getNotes()))
                .toList();

        return new ProjectDetailDto(
                pr.getId(), pr.getCode(), pr.getName(),
                pr.getCustomerId(), cust.getOrDefault(pr.getCustomerId(), ""),
                pr.getOwnerId(), pers.getOrDefault(pr.getOwnerId(), ""),
                pr.getDepartmentId(), dept.getOrDefault(pr.getDepartmentId(), ""),
                pr.getCategoryId(), cat.getOrDefault(pr.getCategoryId(), ""),
                pr.getCaseStatusId(), cs.getOrDefault(pr.getCaseStatusId(), ""),
                pr.getStartDate(), pr.getEndDate(), pr.getProjectStatus(), pr.getNotes(),
                fav, plans, actuals
        );
    }

    @Transactional
    public Project save(Project body) {
        return projectRepository.save(body);
    }

    @Transactional
    public void delete(Long id) {
        resourcePlanRepository.deleteByProjectId(id);
        actualEntryRepository.deleteByProjectId(id);
        favoriteRepository.deleteByUserIdAndProjectId(DemoUser.ID, id);
        projectRepository.deleteById(id);
    }

    @Transactional
    public void toggleFavorite(Long projectId, boolean add) {
        projectRepository.findById(projectId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (add) {
            if (favoriteRepository.findByUserIdAndProjectId(DemoUser.ID, projectId).isEmpty()) {
                favoriteRepository.save(Favorite.builder().userId(DemoUser.ID).projectId(projectId).build());
            }
        } else {
            favoriteRepository.deleteByUserIdAndProjectId(DemoUser.ID, projectId);
        }
    }
}
