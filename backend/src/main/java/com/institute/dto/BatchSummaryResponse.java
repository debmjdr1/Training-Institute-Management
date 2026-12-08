package com.institute.dto;

public record BatchSummaryResponse(
        Long batchId,
        String batchCode,
        String courseTitle,
        String trainerName,
        Integer capacity,
        long enrolledCount,
        long waitlistedCount,
        long seatsLeft,
        double averageAttendance
) {}
