package com.olivesmart.data.repository;

import com.olivesmart.data.entity.Parcelle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ParcelleRepository extends JpaRepository<Parcelle, Long> {

    List<Parcelle> findByFarmerIdOrderByCreatedAtDesc(Long farmerId);

    List<Parcelle> findAllByOrderByCreatedAtDesc();
}
