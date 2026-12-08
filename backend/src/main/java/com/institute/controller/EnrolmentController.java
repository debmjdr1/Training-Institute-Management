package com.institute.controller;

import com.institute.dto.AttendanceRequest;
import com.institute.dto.EnrolmentRequest;
import com.institute.dto.EnrolmentResponse;
import com.institute.service.EnrolmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrolments")
public class EnrolmentController {

    private final EnrolmentService enrolmentService;

    public EnrolmentController(EnrolmentService enrolmentService) {
        this.enrolmentService = enrolmentService;
    }

    @GetMapping
    public List<EnrolmentResponse> list(@RequestParam(required = false) String search) {
        return enrolmentService.findAll(search);
    }

    @GetMapping("/{id}")
    public EnrolmentResponse getById(@PathVariable Long id) {
        return enrolmentService.findById(id);
    }

    @PostMapping
    public ResponseEntity<EnrolmentResponse> enrol(@Valid @RequestBody EnrolmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enrolmentService.enrol(req));
    }

    @PutMapping("/{id}/attendance")
    public EnrolmentResponse updateAttendance(@PathVariable Long id,
                                              @Valid @RequestBody AttendanceRequest req) {
        return enrolmentService.updateAttendance(id, req);
    }

    @PatchMapping("/{id}/withdraw")
    public EnrolmentResponse withdraw(@PathVariable Long id) {
        return enrolmentService.withdraw(id);
    }

    @PatchMapping("/{id}/complete")
    public EnrolmentResponse complete(@PathVariable Long id) {
        return enrolmentService.complete(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        enrolmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
