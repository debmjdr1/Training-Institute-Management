package com.institute.dto;

import jakarta.validation.constraints.*;

public record TrainerRequest(

        @NotBlank(message = "Trainer code is required")
        @Size(max = 30)
        String trainerCode,

        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 120)
        String email,

        @Pattern(regexp = "^$|^[0-9+\\-\\s]{7,20}$", message = "Phone must be 7-20 digits")
        String phone,

        @Size(max = 150)
        String expertise,

        Boolean active
) {}
