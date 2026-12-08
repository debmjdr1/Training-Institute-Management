package com.institute.repository;

import com.institute.entity.Trainer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TrainerRepository extends JpaRepository<Trainer, Long> {

    boolean existsByTrainerCodeIgnoreCase(String trainerCode);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByTrainerCodeIgnoreCaseAndTrainerIdNot(String trainerCode, Long trainerId);

    boolean existsByEmailIgnoreCaseAndTrainerIdNot(String email, Long trainerId);

    @Query("""
            select t from Trainer t
            where (:search is null or :search = ''
               or lower(t.fullName) like lower(concat('%', :search, '%'))
               or lower(t.trainerCode) like lower(concat('%', :search, '%'))
               or lower(t.email) like lower(concat('%', :search, '%'))
               or lower(t.expertise) like lower(concat('%', :search, '%')))
            order by t.trainerId desc
            """)
    List<Trainer> search(@Param("search") String search);
}
