package com.institute.entity;

import com.institute.entity.enums.BatchMode;
import com.institute.entity.enums.BatchStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

/**
 * A scheduled run of one course by one trainer. Students enrol into a batch.
 */
@Entity
@Table(
        name = "batch",
        uniqueConstraints = @UniqueConstraint(name = "uk_batch_code", columnNames = "batch_code")
)
@Getter
@Setter
public class Batch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "batch_id")
    private Long batchId;

    @Column(name = "batch_code", nullable = false, length = 30)
    private String batchCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_batch_course"))
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trainer_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_batch_trainer"))
    private Trainer trainer;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BatchMode mode;

    @Column(nullable = false)
    private Integer capacity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BatchStatus status = BatchStatus.PLANNED;

    /** Venue address. Used by the Google Maps feature on the batch detail page. */
    @Column(name = "venue_address", length = 250)
    private String venueAddress;
}
