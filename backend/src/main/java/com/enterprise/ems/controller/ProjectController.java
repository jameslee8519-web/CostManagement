package com.enterprise.ems.controller;

import com.enterprise.ems.dto.PageResponse;
import com.enterprise.ems.dto.ProjectDetailDto;
import com.enterprise.ems.dto.ProjectListItemDto;
import com.enterprise.ems.entity.Project;
import com.enterprise.ems.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public PageResponse<ProjectListItemDto> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String projectStatus,
            @RequestParam(required = false) Long ownerId,
            @RequestParam(required = false) Long departmentId
    ) {
        return projectService.list(page, size, name, customerId, projectStatus, ownerId, departmentId);
    }

    @GetMapping("/{id}")
    public ProjectDetailDto get(@PathVariable Long id) {
        return projectService.get(id);
    }

    @PostMapping
    public Project create(@RequestBody Project body) {
        body.setId(null);
        return projectService.save(body);
    }

    @PutMapping("/{id}")
    public Project update(@PathVariable Long id, @RequestBody Project body) {
        projectService.get(id);
        body.setId(id);
        return projectService.save(body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        projectService.delete(id);
    }

    @PostMapping("/{id}/favorite")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void favorite(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        Boolean f = body.get("favorited");
        projectService.toggleFavorite(id, Boolean.TRUE.equals(f));
    }
}
