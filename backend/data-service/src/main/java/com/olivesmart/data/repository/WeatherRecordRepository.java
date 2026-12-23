package com.olivesmart.data.repository;

import com.olivesmart.data.entity.WeatherRecord;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WeatherRecordRepository extends JpaRepository<WeatherRecord, Long> {

    List<WeatherRecord> findAllByOrderByDateAsc();

    List<WeatherRecord> findAllByOrderByDateDesc(Pageable pageable);

    List<WeatherRecord> findByDateBetweenOrderByDateAsc(LocalDate from, LocalDate to);

    List<WeatherRecord> findByDateGreaterThanEqualOrderByDateAsc(LocalDate from);

    List<WeatherRecord> findByDateLessThanEqualOrderByDateAsc(LocalDate to);

    Optional<WeatherRecord> findFirstByOrderByDateDesc();

    Optional<WeatherRecord> findByDate(LocalDate date);

    @Query("select min(w.date) from WeatherRecord w")
    Optional<LocalDate> findMinDate();

    @Query("select max(w.date) from WeatherRecord w")
    Optional<LocalDate> findMaxDate();
}
