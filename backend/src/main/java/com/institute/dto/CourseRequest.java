package com.institute.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CourseRequest(

        @NotBlank(message = "Course code is required")
        @Size(max = 30, message = "Course code must be at most 30 characters")
        String courseCode,

        @NotBlank(message = "Title is required")
        @Size(max = 150)
        String title,

        @Size(max = 80)
        String category,

        @NotNull(message = "Duration is required")
        @Min(value = 1, message = "Duration must be at least 1 hour")
        Integer durationHours,

        @NotNull(message = "Fee is required")
        @DecimalMin(value = "0.0", message = "Fee cannot be negative")
        @Digits(integer = 8, fraction = 2)
        BigDecimal fee,

        @Size(max = 500)
        String description,

        Boolean active
) {}
