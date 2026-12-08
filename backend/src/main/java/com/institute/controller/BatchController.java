package com.institute.controller;

import com.institute.dto.BatchRequest;
import com.institute.dto.BatchResponse;
import com.institute.dto.BatchSummaryResponse;
import com.institute.dto.EnrolmentResponse;
import com.institute.service.BatchService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/batches")
public class BatchController {

    private final BatchService batchService;

    public BatchController(BatchService batchService) {
        this.batchService = batchService;
    }

    @GetMapping
    public List<BatchResponse> list(@RequestParam(required = false) String search) {
        return batchService.findAll(search);
    }

    @GetMapping("/{id}")
    public BatchResponse getById(@PathVariable Long id) {
        return batchService.findById(id);
    }

    @PostMapping
    public ResponseEntity<BatchResponse> create(@Valid @RequestBody BatchRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(batchService.create(req));
    }

    @PutMapping("/{id}")
    public BatchResponse update(@PathVariable Long id, @Valid @RequestBody BatchRequest req) {
        return batchService.update(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        batchService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/cancel")
    public BatchResponse cancel(@PathVariable Long id) {
        return batchService.cancel(id);
    }

    @GetMapping("/{id}/roster")
    public List<EnrolmentResponse> roster(@PathVariable Long id) {
        return batchService.getRoster(id);
    }

    @GetMapping("/{id}/summary")
    public BatchSummaryResponse summary(@PathVariable Long id) {
        return batchService.getSummary(id);
    }
}
