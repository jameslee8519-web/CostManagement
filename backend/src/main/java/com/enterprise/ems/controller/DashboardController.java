package com.enterprise.ems.controller;

import com.enterprise.ems.dto.DashboardDto;
import com.enterprise.ems.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public DashboardDto summary(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String projectStatus
    ) {
        return dashboardService.summary(month, departmentId, projectStatus);
    }
}
