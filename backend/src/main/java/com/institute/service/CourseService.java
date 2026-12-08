package com.institute.service;

import com.institute.dto.CourseRequest;
import com.institute.dto.CourseResponse;
import com.institute.entity.Course;
import com.institute.exception.ConflictException;
import com.institute.exception.ResourceNotFoundException;
import com.institute.repository.BatchRepository;
import com.institute.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;

    public CourseService(CourseRepository courseRepository, BatchRepository batchRepository) {
        this.courseRepository = courseRepository;
        this.batchRepository = batchRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> findAll(String search) {
        return courseRepository.search(search).stream().map(CourseResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse findById(Long id) {
        return CourseResponse.from(getOrThrow(id));
    }

    public CourseResponse create(CourseRequest req) {
        if (courseRepository.existsByCourseCodeIgnoreCase(req.courseCode())) {
            throw new ConflictException("Course code '" + req.courseCode() + "' already exists");
        }
        Course c = new Course();
        apply(c, req);
        return CourseResponse.from(courseRepository.save(c));
    }

    public CourseResponse update(Long id, CourseRequest req) {
        Course c = getOrThrow(id);
        if (courseRepository.existsByCourseCodeIgnoreCaseAndCourseIdNot(req.courseCode(), id)) {
            throw new ConflictException("Course code '" + req.courseCode() + "' already exists");
        }
        apply(c, req);
        return CourseResponse.from(courseRepository.save(c));
    }

    /**
     * Hard delete only when no batch references the course. Otherwise the caller
     * should deactivate instead (see deactivate()).
     */
    public void delete(Long id) {
        Course c = getOrThrow(id);
        if (batchRepository.existsByCourse_CourseId(id)) {
            throw new ConflictException(
                    "Course has batches and cannot be deleted. Deactivate it instead.");
        }
        courseRepository.delete(c);
    }

    public CourseResponse deactivate(Long id) {
        Course c = getOrThrow(id);
        c.setActive(false);
        return CourseResponse.from(courseRepository.save(c));
    }

    private Course getOrThrow(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", id));
    }

    private void apply(Course c, CourseRequest req) {
        c.setCourseCode(req.courseCode().trim());
        c.setTitle(req.title().trim());
        c.setCategory(req.category());
        c.setDurationHours(req.durationHours());
        c.setFee(req.fee());
        c.setDescription(req.description());
        c.setActive(req.active() == null ? Boolean.TRUE : req.active());
    }
}
