package com.institute.dto;

import com.institute.entity.Batch;
import com.institute.entity.enums.BatchMode;
import com.institute.entity.enums.BatchStatus;

import java.time.LocalDate;

public record BatchResponse(
        Long batchId,
        String batchCode,
        Long courseId,
        String courseTitle,
        Long trainerId,
        String trainerName,
        LocalDate startDate,
        LocalDate endDate,
        BatchMode mode,
        Integer capacity,
        BatchStatus status,
        String venueAddress
) {
    public static BatchResponse from(Batch b) {
        return new BatchResponse(
                b.getBatchId(),
                b.getBatchCode(),
                b.getCourse().getCourseId(),
                b.getCourse().getTitle(),
                b.getTrainer().getTrainerId(),
                b.getTrainer().getFullName(),
                b.getStartDate(),
                b.getEndDate(),
                b.getMode(),
                b.getCapacity(),
                b.getStatus(),
                b.getVenueAddress());
    }
}
