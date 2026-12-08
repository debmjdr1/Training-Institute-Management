package com.institute.dto;

import com.institute.entity.enums.BatchMode;
import com.institute.entity.enums.BatchStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record BatchRequest(

        @NotBlank(message = "Batch code is required")
        @Size(max = 30)
        String batchCode,

        @NotNull(message = "Course is required")
        Long courseId,

        @NotNull(message = "Trainer is required")
        Long trainerId,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "End date is required")
        LocalDate endDate,

        @NotNull(message = "Mode is required")
        BatchMode mode,

        @NotNull(message = "Capacity is required")
        @Min(value = 1, message = "Capacity must be at least 1")
        Integer capacity,

        BatchStatus status,

        @Size(max = 250)
        String venueAddress
) {}
