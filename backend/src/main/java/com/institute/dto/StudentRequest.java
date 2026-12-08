package com.institute.dto;

import com.institute.entity.enums.StudentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record StudentRequest(

        @NotBlank(message = "Student code is required")
        @Size(max = 30)
        String studentCode,

        @NotBlank(message = "Full name is required")
        @Size(max = 120)
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 120)
        String email,

        @Pattern(regexp = "^$|^[0-9+\\-\\s]{7,20}$", message = "Phone must be 7-20 digits")
        String phone,

        @Size(max = 120)
        String qualification,

        @NotNull(message = "Registration date is required")
        @PastOrPresent(message = "Registration date cannot be in the future")
        LocalDate registrationDate,

        StudentStatus status
) {}
