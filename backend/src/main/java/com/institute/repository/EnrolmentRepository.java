package com.institute.repository;

import com.institute.entity.Enrolment;
import com.institute.entity.enums.EnrolmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface EnrolmentRepository extends JpaRepository<Enrolment, Long> {

    List<Enrolment> findByBatch_BatchIdOrderByEnrolmentIdAsc(Long batchId);

    long countByBatch_BatchIdAndStatus(Long batchId, EnrolmentStatus status);

    boolean existsByBatch_BatchId(Long batchId);

    boolean existsByStudent_StudentId(Long studentId);

    /** True when the student already holds an active (ENROLLED/WAITLISTED) row in the batch. */
    @Query("""
            select case when count(e) > 0 then true else false end
            from Enrolment e
            where e.student.studentId = :studentId
              and e.batch.batchId = :batchId
              and e.status in (com.institute.entity.enums.EnrolmentStatus.ENROLLED,
                               com.institute.entity.enums.EnrolmentStatus.WAITLISTED)
            """)
    boolean hasActiveEnrolment(@Param("studentId") Long studentId,
                               @Param("batchId") Long batchId);

    @Query("""
            select coalesce(avg(e.attendancePercentage), 0)
            from Enrolment e
            where e.batch.batchId = :batchId
              and e.attendancePercentage is not null
            """)
    Double averageAttendance(@Param("batchId") Long batchId);

    @Query("""
            select e from Enrolment e
            where (:search is null or :search = ''
               or lower(e.student.fullName) like lower(concat('%', :search, '%'))
               or lower(e.batch.batchCode) like lower(concat('%', :search, '%')))
            order by e.enrolmentId desc
            """)
    List<Enrolment> search(@Param("search") String search);

    long countByStatus(EnrolmentStatus status);
}
