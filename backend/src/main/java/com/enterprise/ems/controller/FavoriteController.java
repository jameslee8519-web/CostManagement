package com.enterprise.ems.controller;

import com.enterprise.ems.dto.ProjectListItemDto;
import com.enterprise.ems.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final ProjectService projectService;

    @GetMapping
    public List<ProjectListItemDto> list() {
        return projectService.listFavorites();
    }
}
