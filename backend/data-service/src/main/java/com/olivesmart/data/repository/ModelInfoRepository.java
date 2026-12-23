package com.olivesmart.data.repository;

import com.olivesmart.data.entity.ModelInfo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ModelInfoRepository extends JpaRepository<ModelInfo, Long> {

    Optional<ModelInfo> findByName(String name);

    boolean existsByName(String name);
}
