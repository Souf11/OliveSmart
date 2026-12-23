package com.olivesmart.data.repository;

import com.olivesmart.data.entity.PredictionRecord;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PredictionRecordRepository extends JpaRepository<PredictionRecord, Long> {

    List<PredictionRecord> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<PredictionRecord> findByFarmerIdOrderByCreatedAtDesc(Long farmerId, Pageable pageable);

    List<PredictionRecord> findByParcelleIdOrderByCreatedAtDesc(Long parcelleId, Pageable pageable);
}
