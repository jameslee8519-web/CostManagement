package com.enterprise.ems.controller;

import com.enterprise.ems.dto.ResourceUtilizationDto;
import com.enterprise.ems.service.ResourceUtilizationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/resource-utilization")
@RequiredArgsConstructor
public class ResourceUtilizationController {

    private final ResourceUtilizationService resourceUtilizationService;

    @GetMapping
    public ResourceUtilizationDto get(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long personId
    ) {
        return resourceUtilizationService.build(month, departmentId, personId);
    }
}
