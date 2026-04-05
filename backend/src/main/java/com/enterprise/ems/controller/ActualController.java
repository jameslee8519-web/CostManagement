package com.enterprise.ems.controller;

import com.enterprise.ems.dto.ActualRowDto;
import com.enterprise.ems.dto.PageResponse;
import com.enterprise.ems.entity.ActualEntry;
import com.enterprise.ems.entity.Person;
import com.enterprise.ems.entity.Project;
import com.enterprise.ems.repository.ActualEntryRepository;
import com.enterprise.ems.repository.PersonRepository;
import com.enterprise.ems.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/actuals")
@RequiredArgsConstructor
public class ActualController {

    private final ActualEntryRepository actualEntryRepository;
    private final PersonRepository personRepository;
    private final ProjectRepository projectRepository;

    @GetMapping
    public PageResponse<ActualRowDto> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) Long personId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to
    ) {
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        Map<Long, String> proj = projectRepository.findAll().stream().collect(Collectors.toMap(Project::getId, Project::getName));

        List<ActualRowDto> all = actualEntryRepository.findAll().stream()
                .filter(a -> projectId == null || Objects.equals(projectId, a.getProjectId()))
                .filter(a -> personId == null || Objects.equals(personId, a.getPersonId()))
                .filter(a -> status == null || status.isBlank() || Objects.equals(status, a.getStatus()))
                .filter(a -> from == null || !a.getDate().isBefore(from))
                .filter(a -> to == null || !a.getDate().isAfter(to))
                .sorted(Comparator.comparing(ActualEntry::getDate).reversed().thenComparing(ActualEntry::getId))
                .map(a -> new ActualRowDto(a.getId(), a.getDate(), a.getPersonId(), pers.getOrDefault(a.getPersonId(), ""),
                        a.getProjectId(), proj.getOrDefault(a.getProjectId(), ""), a.getHours(), a.getPhase(), a.getStatus(), a.getNotes()))
                .toList();

        int total = all.size();
        int fromIdx = Math.min(page * size, total);
        int toIdx = Math.min(fromIdx + size, total);
        List<ActualRowDto> slice = fromIdx >= total ? List.of() : all.subList(fromIdx, toIdx);
        int totalPages = size == 0 ? 0 : (int) Math.ceil(total / (double) size);
        return new PageResponse<>(slice, page, size, total, totalPages);
    }

    @GetMapping("/{id}")
    public ActualRowDto get(@PathVariable Long id) {
        ActualEntry a = actualEntryRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        Map<Long, String> pers = personRepository.findAll().stream().collect(Collectors.toMap(Person::getId, Person::getName));
        Map<Long, String> proj = projectRepository.findAll().stream().collect(Collectors.toMap(Project::getId, Project::getName));
        return new ActualRowDto(a.getId(), a.getDate(), a.getPersonId(), pers.getOrDefault(a.getPersonId(), ""),
                a.getProjectId(), proj.getOrDefault(a.getProjectId(), ""), a.getHours(), a.getPhase(), a.getStatus(), a.getNotes());
    }

    @PostMapping
    public ActualEntry create(@RequestBody ActualEntry body) {
        body.setId(null);
        return actualEntryRepository.save(body);
    }

    @PutMapping("/{id}")
    public ActualEntry update(@PathVariable Long id, @RequestBody ActualEntry body) {
        actualEntryRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        body.setId(id);
        return actualEntryRepository.save(body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        actualEntryRepository.deleteById(id);
    }
}
