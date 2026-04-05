package com.enterprise.ems.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "projects")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 64)
    private String code;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "customer_id")
    private Long customerId;

    @Column(name = "owner_id")
    private Long ownerId;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "case_status_id")
    private Long caseStatusId;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    /** プロジェクト状態: 計画中 / 進行中 / 完了 / 保留 */
    @Column(name = "project_status", length = 32)
    private String projectStatus;

    @Column(length = 2000)
    private String notes;
}
