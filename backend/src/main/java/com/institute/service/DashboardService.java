package com.institute.service;

import com.institute.dto.BatchResponse;
import com.institute.dto.DashboardResponse;
import com.institute.entity.enums.BatchStatus;
import com.institute.entity.enums.EnrolmentStatus;
import com.institute.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final CourseRepository courseRepository;
    private final TrainerRepository trainerRepository;
    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;
    private final EnrolmentRepository enrolmentRepository;

    public DashboardService(CourseRepository courseRepository,
                            TrainerRepository trainerRepository,
                            StudentRepository studentRepository,
                            BatchRepository batchRepository,
                            EnrolmentRepository enrolmentRepository) {
        this.courseRepository = courseRepository;
        this.trainerRepository = trainerRepository;
        this.studentRepository = studentRepository;
        this.batchRepository = batchRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    public DashboardResponse getDashboard() {
        List<BatchResponse> upcoming = batchRepository.findUpcoming().stream()
                .limit(5).map(BatchResponse::from).toList();

        return new DashboardResponse(
                courseRepository.count(),
                courseRepository.countByActiveTrue(),
                trainerRepository.count(),
                studentRepository.count(),
                batchRepository.count(),
                batchRepository.countByStatus(BatchStatus.RUNNING),
                batchRepository.countByStatus(BatchStatus.PLANNED),
                enrolmentRepository.count(),
                enrolmentRepository.countByStatus(EnrolmentStatus.ENROLLED),
                upcoming);
    }
}
