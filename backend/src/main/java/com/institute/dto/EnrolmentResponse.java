package com.institute.dto;

import com.institute.entity.Enrolment;
import com.institute.entity.enums.EnrolmentStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EnrolmentResponse(
        Long enrolmentId,
        Long studentId,
        String studentName,
        String studentCode,
        Long batchId,
        String batchCode,
        String courseTitle,
        LocalDate enrolmentDate,
        EnrolmentStatus status,
        BigDecimal attendancePercentage,
        String remarks
) {
    public static EnrolmentResponse from(Enrolment e) {
        return new EnrolmentResponse(
                e.getEnrolmentId(),
                e.getStudent().getStudentId(),
                e.getStudent().getFullName(),
                e.getStudent().getStudentCode(),
                e.getBatch().getBatchId(),
                e.getBatch().getBatchCode(),
                e.getBatch().getCourse().getTitle(),
                e.getEnrolmentDate(),
                e.getStatus(),
                e.getAttendancePercentage(),
                e.getRemarks());
    }
}
