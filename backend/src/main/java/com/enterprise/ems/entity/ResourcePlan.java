package com.enterprise.ems.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "resource_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResourcePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "project_id", nullable = false)
    private Long projectId;

    /** yyyy-MM */
    @Column(nullable = false, length = 7)
    private String month;

    @Column(name = "person_id", nullable = false)
    private Long personId;

    @Column(length = 120)
    private String role;

    @Column(name = "planned_hours")
    private Double plannedHours;

    private Double utilization;

    @Column(length = 500)
    private String notes;
}
