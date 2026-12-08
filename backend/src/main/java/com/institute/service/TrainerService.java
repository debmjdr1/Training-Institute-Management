package com.institute.service;

import com.institute.dto.TrainerRequest;
import com.institute.dto.TrainerResponse;
import com.institute.entity.Trainer;
import com.institute.exception.ConflictException;
import com.institute.exception.ResourceNotFoundException;
import com.institute.repository.BatchRepository;
import com.institute.repository.TrainerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class TrainerService {

    private final TrainerRepository trainerRepository;
    private final BatchRepository batchRepository;

    public TrainerService(TrainerRepository trainerRepository, BatchRepository batchRepository) {
        this.trainerRepository = trainerRepository;
        this.batchRepository = batchRepository;
    }

    @Transactional(readOnly = true)
    public List<TrainerResponse> findAll(String search) {
        return trainerRepository.search(search).stream().map(TrainerResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TrainerResponse findById(Long id) {
        return TrainerResponse.from(getOrThrow(id));
    }

    public TrainerResponse create(TrainerRequest req) {
        if (trainerRepository.existsByTrainerCodeIgnoreCase(req.trainerCode())) {
            throw new ConflictException("Trainer code '" + req.trainerCode() + "' already exists");
        }
        if (trainerRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ConflictException("Email '" + req.email() + "' already exists");
        }
        Trainer t = new Trainer();
        apply(t, req);
        return TrainerResponse.from(trainerRepository.save(t));
    }

    public TrainerResponse update(Long id, TrainerRequest req) {
        Trainer t = getOrThrow(id);
        if (trainerRepository.existsByTrainerCodeIgnoreCaseAndTrainerIdNot(req.trainerCode(), id)) {
            throw new ConflictException("Trainer code '" + req.trainerCode() + "' already exists");
        }
        if (trainerRepository.existsByEmailIgnoreCaseAndTrainerIdNot(req.email(), id)) {
            throw new ConflictException("Email '" + req.email() + "' already exists");
        }
        apply(t, req);
        return TrainerResponse.from(trainerRepository.save(t));
    }

    public void delete(Long id) {
        Trainer t = getOrThrow(id);
        if (batchRepository.existsByTrainer_TrainerId(id)) {
            throw new ConflictException(
                    "Trainer is assigned to batches and cannot be deleted. Deactivate instead.");
        }
        trainerRepository.delete(t);
    }

    public TrainerResponse deactivate(Long id) {
        Trainer t = getOrThrow(id);
        t.setActive(false);
        return TrainerResponse.from(trainerRepository.save(t));
    }

    private Trainer getOrThrow(Long id) {
        return trainerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer", id));
    }

    private void apply(Trainer t, TrainerRequest req) {
        t.setTrainerCode(req.trainerCode().trim());
        t.setFullName(req.fullName().trim());
        t.setEmail(req.email().trim().toLowerCase());
        t.setPhone(req.phone());
        t.setExpertise(req.expertise());
        t.setActive(req.active() == null ? Boolean.TRUE : req.active());
    }
}
