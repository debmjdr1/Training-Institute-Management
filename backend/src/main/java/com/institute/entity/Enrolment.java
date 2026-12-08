package com.institute.entity;

import com.institute.entity.enums.EnrolmentStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Links a student to a batch. A student may hold only one active
 * (ENROLLED or WAITLISTED) enrolment per batch at a time.
 */
@Entity
@Table(
        name = "enrolment",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_enrolment_active",
                columnNames = {"student_id", "batch_id", "active_flag"})
)
@Getter
@Setter
public class Enrolment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "enrolment_id")
    private Long enrolmentId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_enrolment_student"))
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "batch_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_enrolment_batch"))
    private Batch batch;

    @Column(name = "enrolment_date", nullable = false)
    private LocalDate enrolmentDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EnrolmentStatus status = EnrolmentStatus.ENROLLED;

    @Column(name = "attendance_percentage", precision = 5, scale = 2)
    private BigDecimal attendancePercentage;

    @Column(length = 250)
    private String remarks;

    /**
     * Safety-net for the "one active enrolment" rule at the database level.
     * It holds 1 while the row is ENROLLED or WAITLISTED, and NULL otherwise,
     * so the unique key (student_id, batch_id, active_flag) only bites on
     * active rows. MySQL treats multiple NULLs as distinct, which is exactly
     * what we want for withdrawn/completed history. Hibernate keeps it in sync.
     */
    @Column(name = "active_flag")
    private Integer activeFlag = 1;

    @PrePersist
    @PreUpdate
    private void syncActiveFlag() {
        this.activeFlag = (status == EnrolmentStatus.ENROLLED
                || status == EnrolmentStatus.WAITLISTED) ? 1 : null;
    }
}
