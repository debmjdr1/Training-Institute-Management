package com.institute.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

/**
 * A trainer who conducts batches. One trainer can conduct many batches.
 */
@Entity
@Table(
        name = "trainer",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_trainer_code", columnNames = "trainer_code"),
                @UniqueConstraint(name = "uk_trainer_email", columnNames = "email")
        }
)
@Getter
@Setter
public class Trainer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "trainer_id")
    private Long trainerId;

    @Column(name = "trainer_code", nullable = false, length = 30)
    private String trainerCode;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, length = 120)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(length = 150)
    private String expertise;

    @Column(nullable = false)
    private Boolean active = true;
}
