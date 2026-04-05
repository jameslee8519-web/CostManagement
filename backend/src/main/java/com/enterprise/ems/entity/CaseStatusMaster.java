package com.enterprise.ems.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "case_statuses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaseStatusMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 64)
    private String code;

    /** UI用トークン: default | success | warning | danger | muted */
    @Column(length = 32)
    private String colorToken;
}
