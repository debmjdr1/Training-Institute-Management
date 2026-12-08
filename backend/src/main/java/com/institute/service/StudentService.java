package com.institute.service;

import com.institute.dto.StudentRequest;
import com.institute.dto.StudentResponse;
import com.institute.entity.Student;
import com.institute.entity.enums.StudentStatus;
import com.institute.exception.ConflictException;
import com.institute.exception.ResourceNotFoundException;
import com.institute.repository.EnrolmentRepository;
import com.institute.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final EnrolmentRepository enrolmentRepository;

    public StudentService(StudentRepository studentRepository,
                          EnrolmentRepository enrolmentRepository) {
        this.studentRepository = studentRepository;
        this.enrolmentRepository = enrolmentRepository;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> findAll(String search) {
        return studentRepository.search(search).stream().map(StudentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse findById(Long id) {
        return StudentResponse.from(getOrThrow(id));
    }

    public StudentResponse create(StudentRequest req) {
        if (studentRepository.existsByStudentCodeIgnoreCase(req.studentCode())) {
            throw new ConflictException("Student code '" + req.studentCode() + "' already exists");
        }
        if (studentRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ConflictException("Email '" + req.email() + "' already exists");
        }
        Student s = new Student();
        apply(s, req);
        return StudentResponse.from(studentRepository.save(s));
    }

    public StudentResponse update(Long id, StudentRequest req) {
        Student s = getOrThrow(id);
        if (studentRepository.existsByStudentCodeIgnoreCaseAndStudentIdNot(req.studentCode(), id)) {
            throw new ConflictException("Student code '" + req.studentCode() + "' already exists");
        }
        if (studentRepository.existsByEmailIgnoreCaseAndStudentIdNot(req.email(), id)) {
            throw new ConflictException("Email '" + req.email() + "' already exists");
        }
        apply(s, req);
        return StudentResponse.from(studentRepository.save(s));
    }

    public void delete(Long id) {
        Student s = getOrThrow(id);
        if (enrolmentRepository.existsByStudent_StudentId(id)) {
            throw new ConflictException(
                    "Student has enrolments and cannot be deleted. Deactivate instead.");
        }
        studentRepository.delete(s);
    }

    public StudentResponse deactivate(Long id) {
        Student s = getOrThrow(id);
        s.setStatus(StudentStatus.INACTIVE);
        return StudentResponse.from(studentRepository.save(s));
    }

    private Student getOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", id));
    }

    private void apply(Student s, StudentRequest req) {
        s.setStudentCode(req.studentCode().trim());
        s.setFullName(req.fullName().trim());
        s.setEmail(req.email().trim().toLowerCase());
        s.setPhone(req.phone());
        s.setQualification(req.qualification());
        s.setRegistrationDate(req.registrationDate());
        s.setStatus(req.status() == null ? StudentStatus.ACTIVE : req.status());
    }
}
