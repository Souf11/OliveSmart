package com.olivesmart.data.service;

import com.olivesmart.data.config.ResourceNotFoundException;
import com.olivesmart.data.entity.ModelInfo;
import com.olivesmart.data.repository.ModelInfoRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ModelService {

    private final ModelInfoRepository repository;

    public ModelService(ModelInfoRepository repository) {
        this.repository = repository;
    }

    public List<ModelInfo> getAll() {
        return repository.findAll();
    }

    public ModelInfo getByName(String name) {
        return repository.findByName(name)
                .orElseThrow(() -> new ResourceNotFoundException("Modele introuvable : " + name));
    }

    public List<ModelInfo> createBulk(List<ModelInfo> models) {
        return repository.saveAll(models);
    }

    public long count() {
        return repository.count();
    }
}
