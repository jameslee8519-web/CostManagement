package com.enterprise.ems.controller;

import com.enterprise.ems.dto.PageResponse;
import com.enterprise.ems.entity.CaseStatusMaster;
import com.enterprise.ems.repository.CaseStatusMasterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/masters/case-statuses")
@RequiredArgsConstructor
public class CaseStatusController {

    private final CaseStatusMasterRepository repository;

    @GetMapping
    public PageResponse<CaseStatusMaster> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String q
    ) {
        var pg = PageRequest.of(page, size, Sort.by("id"));
        Page<CaseStatusMaster> p = (q == null || q.isBlank()) ? repository.findAll(pg) : repository.findByNameContainingIgnoreCase(q.trim(), pg);
        return new PageResponse<>(p.getContent(), p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages());
    }

    @GetMapping("/{id}")
    public CaseStatusMaster get(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PostMapping
    public CaseStatusMaster create(@RequestBody CaseStatusMaster body) {
        body.setId(null);
        return repository.save(body);
    }

    @PutMapping("/{id}")
    public CaseStatusMaster update(@PathVariable Long id, @RequestBody CaseStatusMaster body) {
        repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        body.setId(id);
        return repository.save(body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }
}
