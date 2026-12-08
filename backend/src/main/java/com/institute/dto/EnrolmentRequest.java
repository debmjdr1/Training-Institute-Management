package com.institute.dto;

import jakarta.validation.constraints.NotNull;

public record EnrolmentRequest(

        @NotNull(message = "Student is required")
        Long studentId,

        @NotNull(message = "Batch is required")
        Long batchId,

        /**
         * When the batch is full and waitlistIfFull is true, the student is
         * placed on the waitlist instead of being rejected.
         */
        Boolean waitlistIfFull
) {}
