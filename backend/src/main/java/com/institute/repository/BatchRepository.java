package com.institute.repository;

import com.institute.entity.Batch;
import com.institute.entity.enums.BatchStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    boolean existsByBatchCodeIgnoreCase(String batchCode);

    boolean existsByBatchCodeIgnoreCaseAndBatchIdNot(String batchCode, Long batchId);

    long countByStatus(BatchStatus status);

    boolean existsByCourse_CourseId(Long courseId);

    boolean existsByTrainer_TrainerId(Long trainerId);

    /**
     * Pessimistic lock on the batch row. Used while checking capacity during
     * enrolment so two concurrent requests cannot both take the last seat.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Batch b where b.batchId = :id")
    Optional<Batch> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            select b from Batch b
            where (:search is null or :search = ''
               or lower(b.batchCode) like lower(concat('%', :search, '%'))
               or lower(b.course.title) like lower(concat('%', :search, '%'))
               or lower(b.trainer.fullName) like lower(concat('%', :search, '%')))
            order by b.startDate desc
            """)
    List<Batch> search(@Param("search") String search);

    @Query("""
            select b from Batch b
            where b.status in (com.institute.entity.enums.BatchStatus.PLANNED,
                               com.institute.entity.enums.BatchStatus.RUNNING)
            order by b.startDate asc
            """)
    List<Batch> findUpcoming();
}
