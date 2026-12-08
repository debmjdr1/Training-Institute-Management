package com.institute.service;

import com.institute.dto.AttendanceRequest;
import com.institute.dto.EnrolmentRequest;
import com.institute.dto.EnrolmentResponse;
import com.institute.entity.Batch;
import com.institute.entity.Enrolment;
import com.institute.entity.Student;
import com.institute.entity.enums.BatchStatus;
import com.institute.entity.enums.EnrolmentStatus;
import com.institute.entity.enums.StudentStatus;
import com.institute.exception.BusinessRuleException;
import com.institute.exception.ConflictException;
import com.institute.exception.ResourceNotFoundException;
import com.institute.repository.BatchRepository;
import com.institute.repository.EnrolmentRepository;
import com.institute.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class EnrolmentService {

    private final EnrolmentRepository enrolmentRepository;
    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;

    public EnrolmentService(EnrolmentRepository enrolmentRepository,
                            StudentRepository studentRepository,
                            BatchRepository batchRepository) {
        this.enrolmentRepository = enrolmentRepository;
        this.studentRepository = studentRepository;
        this.batchRepository = batchRepository;
    }

    @Transactional(readOnly = true)
    public List<EnrolmentResponse> findAll(String search) {
        return enrolmentRepository.search(search).stream().map(EnrolmentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public EnrolmentResponse findById(Long id) {
        return EnrolmentResponse.from(getOrThrow(id));
    }

    /**
     * Enrol a student into a batch. Enforces, in order:
     * student active, batch eligible, no duplicate active enrolment,
     * capacity (locking the batch row). When full, waitlists only if asked.
     */
    public EnrolmentResponse enrol(EnrolmentRequest req) {
        Student student = studentRepository.findById(req.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student", req.studentId()));
        if (student.getStatus() == StudentStatus.INACTIVE) {
            throw new BusinessRuleException("Student '" + student.getFullName() + "' is inactive");
        }

        // Lock the batch row so two concurrent enrolments cannot both take the last seat.
        Batch batch = batchRepository.findByIdForUpdate(req.batchId())
                .orElseThrow(() -> new ResourceNotFoundException("Batch", req.batchId()));
        if (batch.getStatus() == BatchStatus.CANCELLED
                || batch.getStatus() == BatchStatus.COMPLETED) {
            throw new BusinessRuleException(
                    "Batch '" + batch.getBatchCode() + "' is " + batch.getStatus()
                            + " and is not open for enrolment");
        }

        if (enrolmentRepository.hasActiveEnrolment(student.getStudentId(), batch.getBatchId())) {
            throw new ConflictException(
                    "Student already has an active enrolment in this batch");
        }

        long enrolled = enrolmentRepository
                .countByBatch_BatchIdAndStatus(batch.getBatchId(), EnrolmentStatus.ENROLLED);

        EnrolmentStatus status;
        if (enrolled < batch.getCapacity()) {
            status = EnrolmentStatus.ENROLLED;
        } else if (Boolean.TRUE.equals(req.waitlistIfFull())) {
            status = EnrolmentStatus.WAITLISTED;
        } else {
            throw new ConflictException("Batch is full (capacity " + batch.getCapacity()
                    + "). Resubmit with waitlistIfFull=true to join the waitlist.");
        }

        Enrolment e = new Enrolment();
        e.setStudent(student);
        e.setBatch(batch);
        e.setEnrolmentDate(LocalDate.now());
        e.setStatus(status);
        return EnrolmentResponse.from(enrolmentRepository.save(e));
    }

    /** Update attendance percentage and remarks on an enrolment. */
    public EnrolmentResponse updateAttendance(Long id, AttendanceRequest req) {
        Enrolment e = getOrThrow(id);
        e.setAttendancePercentage(req.attendancePercentage());
        e.setRemarks(req.remarks());
        return EnrolmentResponse.from(enrolmentRepository.save(e));
    }

    /**
     * Withdraw an enrolment. The seat is freed. If a waitlisted student exists,
     * the earliest one is promoted to ENROLLED automatically.
     */
    public EnrolmentResponse withdraw(Long id) {
        Enrolment e = getOrThrow(id);
        if (e.getStatus() == EnrolmentStatus.WITHDRAWN) {
            throw new ConflictException("Enrolment is already withdrawn");
        }
        boolean wasEnrolled = e.getStatus() == EnrolmentStatus.ENROLLED;
        e.setStatus(EnrolmentStatus.WITHDRAWN);
        enrolmentRepository.save(e);

        if (wasEnrolled) {
            promoteFirstWaitlisted(e.getBatch().getBatchId());
        }
        return EnrolmentResponse.from(e);
    }

    /** Mark an enrolment as completed (course finished). */
    public EnrolmentResponse complete(Long id) {
        Enrolment e = getOrThrow(id);
        e.setStatus(EnrolmentStatus.COMPLETED);
        return EnrolmentResponse.from(enrolmentRepository.save(e));
    }

    public void delete(Long id) {
        Enrolment e = getOrThrow(id);
        enrolmentRepository.delete(e);
    }

    private void promoteFirstWaitlisted(Long batchId) {
        enrolmentRepository.findByBatch_BatchIdOrderByEnrolmentIdAsc(batchId).stream()
                .filter(x -> x.getStatus() == EnrolmentStatus.WAITLISTED)
                .findFirst()
                .ifPresent(waiting -> {
                    waiting.setStatus(EnrolmentStatus.ENROLLED);
                    enrolmentRepository.save(waiting);
                });
    }

    private Enrolment getOrThrow(Long id) {
        return enrolmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrolment", id));
    }
}
