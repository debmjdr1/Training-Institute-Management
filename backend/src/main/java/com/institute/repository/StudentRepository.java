package com.institute.repository;

import com.institute.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByStudentCodeIgnoreCase(String studentCode);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByStudentCodeIgnoreCaseAndStudentIdNot(String studentCode, Long studentId);

    boolean existsByEmailIgnoreCaseAndStudentIdNot(String email, Long studentId);

    @Query("""
            select s from Student s
            where (:search is null or :search = ''
               or lower(s.fullName) like lower(concat('%', :search, '%'))
               or lower(s.studentCode) like lower(concat('%', :search, '%'))
               or lower(s.email) like lower(concat('%', :search, '%')))
            order by s.studentId desc
            """)
    List<Student> search(@Param("search") String search);
}
