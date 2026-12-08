package com.institute.service;

import com.institute.dto.*;
import com.institute.entity.Batch;
import com.institute.entity.Course;
import com.institute.entity.Trainer;
import com.institute.entity.enums.BatchStatus;
import com.institute.entity.enums.EnrolmentStatus;
import com.institute.exception.BusinessRuleException;
import com.institute.exception.ConflictException;
import com.institute.exception.ResourceNotFoundException;
import com.institute.repository.BatchRepository;
import com.institute.repository.CourseRepository;
import com.institute.repository.EnrolmentRepository;
import com.institute.repository.TrainerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BatchService {

    private final BatchRepository batchRepository;
    private final CourseRepository courseRepository;
    private final TrainerRepository trainerRepository;
    private final EnrolmentRepository enrolmentRepository;

    public BatchService(BatchRepository batchRepository,
                        CourseRepository courseRepository,
                        TrainerRepository trainerRepository,
                        EnrolmentRepository enrolmentRepository) {
        this.batchRepository = batchRepository;
        this.courseRepository = courseRepository;
        this.trainerRepository = trainerRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    @Transactional(readOnly = true)
    public List<BatchResponse> findAll(String search) {
        return batchRepository.search(search).stream().map(BatchResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BatchResponse findById(Long id) {
        return BatchResponse.from(getOrThrow(id));
    }

    public BatchResponse create(BatchRequest req) {
        if (batchRepository.existsByBatchCodeIgnoreCase(req.batchCode())) {
            throw new ConflictException("Batch code '" + req.batchCode() + "' already exists");
        }
        validateDates(req);
        Course course = loadActiveCourse(req.courseId());
        Trainer trainer = loadActiveTrainer(req.trainerId());

        Batch b = new Batch();
        b.setBatchCode(req.batchCode().trim());
        b.setCourse(course);
        b.setTrainer(trainer);
        b.setStartDate(req.startDate());
        b.setEndDate(req.endDate());
        b.setMode(req.mode());
        b.setCapacity(req.capacity());
        b.setStatus(req.status() == null ? BatchStatus.PLANNED : req.status());
        b.setVenueAddress(req.venueAddress());
        return BatchResponse.from(batchRepository.save(b));
    }

    public BatchResponse update(Long id, BatchRequest req) {
        Batch b = getOrThrow(id);
        if (batchRepository.existsByBatchCodeIgnoreCaseAndBatchIdNot(req.batchCode(), id)) {
            throw new ConflictException("Batch code '" + req.batchCode() + "' already exists");
        }
        validateDates(req);

        long enrolled = enrolmentRepository
                .countByBatch_BatchIdAndStatus(id, EnrolmentStatus.ENROLLED);
        if (req.capacity() < enrolled) {
            throw new ConflictException("Capacity (" + req.capacity()
                    + ") cannot be below the current enrolled count (" + enrolled + ")");
        }

        Course course = loadActiveCourse(req.courseId());
        Trainer trainer = loadActiveTrainer(req.trainerId());

        b.setBatchCode(req.batchCode().trim());
        b.setCourse(course);
        b.setTrainer(trainer);
        b.setStartDate(req.startDate());
        b.setEndDate(req.endDate());
        b.setMode(req.mode());
        b.setCapacity(req.capacity());
        if (req.status() != null) {
            b.setStatus(req.status());
        }
        b.setVenueAddress(req.venueAddress());
        return BatchResponse.from(batchRepository.save(b));
    }

    public void delete(Long id) {
        Batch b = getOrThrow(id);
        if (enrolmentRepository.existsByBatch_BatchId(id)) {
            throw new ConflictException(
                    "Batch has enrolments and cannot be deleted. Cancel it instead.");
        }
        batchRepository.delete(b);
    }

    public BatchResponse cancel(Long id) {
        Batch b = getOrThrow(id);
        b.setStatus(BatchStatus.CANCELLED);
        return BatchResponse.from(batchRepository.save(b));
    }

    @Transactional(readOnly = true)
    public List<EnrolmentResponse> getRoster(Long batchId) {
        getOrThrow(batchId);
        return enrolmentRepository.findByBatch_BatchIdOrderByEnrolmentIdAsc(batchId)
                .stream().map(EnrolmentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BatchSummaryResponse getSummary(Long batchId) {
        Batch b = getOrThrow(batchId);
        long enrolled = enrolmentRepository
                .countByBatch_BatchIdAndStatus(batchId, EnrolmentStatus.ENROLLED);
        long waitlisted = enrolmentRepository
                .countByBatch_BatchIdAndStatus(batchId, EnrolmentStatus.WAITLISTED);
        double avg = enrolmentRepository.averageAttendance(batchId);
        long seatsLeft = Math.max(0, b.getCapacity() - enrolled);
        return new BatchSummaryResponse(
                b.getBatchId(), b.getBatchCode(), b.getCourse().getTitle(),
                b.getTrainer().getFullName(), b.getCapacity(),
                enrolled, waitlisted, seatsLeft, round2(avg));
    }

    private Batch getOrThrow(Long id) {
        return batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Batch", id));
    }

    private void validateDates(BatchRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new BusinessRuleException("End date cannot be before start date");
        }
    }

    private Course loadActiveCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));
        if (Boolean.FALSE.equals(course.getActive())) {
            throw new BusinessRuleException("Course '" + course.getTitle()
                    + "' is inactive and cannot be scheduled");
        }
        return course;
    }

    private Trainer loadActiveTrainer(Long trainerId) {
        Trainer trainer = trainerRepository.findById(trainerId)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer", trainerId));
        if (Boolean.FALSE.equals(trainer.getActive())) {
            throw new BusinessRuleException("Trainer '" + trainer.getFullName()
                    + "' is inactive and cannot be assigned");
        }
        return trainer;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
