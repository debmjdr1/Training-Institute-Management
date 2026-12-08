package com.institute.dto;

import java.util.List;

public record DashboardResponse(
        long totalCourses,
        long activeCourses,
        long totalTrainers,
        long totalStudents,
        long totalBatches,
        long runningBatches,
        long plannedBatches,
        long totalEnrolments,
        long activeEnrolments,
        List<BatchResponse> upcomingBatches
) {}
