package com.institute.dto;

import com.institute.entity.Trainer;

public record TrainerResponse(
        Long trainerId,
        String trainerCode,
        String fullName,
        String email,
        String phone,
        String expertise,
        Boolean active
) {
    public static TrainerResponse from(Trainer t) {
        return new TrainerResponse(
                t.getTrainerId(), t.getTrainerCode(), t.getFullName(), t.getEmail(),
                t.getPhone(), t.getExpertise(), t.getActive());
    }
}
