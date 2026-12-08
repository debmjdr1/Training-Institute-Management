package com.institute.repository;

import com.institute.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCourseCodeIgnoreCase(String courseCode);

    boolean existsByCourseCodeIgnoreCaseAndCourseIdNot(String courseCode, Long courseId);

    long countByActiveTrue();

    @Query("""
            select c from Course c
            where (:search is null or :search = ''
               or lower(c.title) like lower(concat('%', :search, '%'))
               or lower(c.courseCode) like lower(concat('%', :search, '%'))
               or lower(c.category) like lower(concat('%', :search, '%')))
            order by c.courseId desc
            """)
    List<Course> search(@Param("search") String search);
}
