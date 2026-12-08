package com.institute.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * A course offered by the institute. One course can be run as many batches.
 */
@Entity
@Table(
        name = "course",
        uniqueConstraints = @UniqueConstraint(name = "uk_course_code", columnNames = "course_code")
)
@Getter
@Setter
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "course_id")
    private Long courseId;

    @Column(name = "course_code", nullable = false, length = 30)
    private String courseCode;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(length = 80)
    private String category;

    @Column(name = "duration_hours", nullable = false)
    private Integer durationHours;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal fee;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private Boolean active = true;
}
