package com.institute.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/** Used to update attendance and remarks on an existing enrolment. */
public record AttendanceRequest(

        @NotNull(message = "Attendance percentage is required")
        @DecimalMin(value = "0.0", message = "Attendance cannot be below 0")
        @DecimalMax(value = "100.0", message = "Attendance cannot exceed 100")
        BigDecimal attendancePercentage,

        @Size(max = 250)
        String remarks
) {}
