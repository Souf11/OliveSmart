package com.olivesmart.data.service;

import com.olivesmart.data.config.ResourceNotFoundException;
import com.olivesmart.data.entity.WeatherRecord;
import com.olivesmart.data.repository.WeatherRecordRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class WeatherService {

    private final WeatherRecordRepository repository;

    public WeatherService(WeatherRecordRepository repository) {
        this.repository = repository;
    }

    /**
     * Liste des enregistrements meteo, avec filtres de dates optionnels et limite optionnelle.
     * Resultats tries par date ASC.
     */
    public List<WeatherRecord> getWeather(LocalDate from, LocalDate to, Integer limit) {
        List<WeatherRecord> records;
        if (from != null && to != null) {
            records = repository.findByDateBetweenOrderByDateAsc(from, to);
        } else if (from != null) {
            records = repository.findByDateGreaterThanEqualOrderByDateAsc(from);
        } else if (to != null) {
            records = repository.findByDateLessThanEqualOrderByDateAsc(to);
        } else {
            records = repository.findAllByOrderByDateAsc();
        }

        if (limit != null && limit > 0 && records.size() > limit) {
            return new ArrayList<>(records.subList(0, limit));
        }
        return records;
    }

    /**
     * Dernier enregistrement meteo disponible.
     */
    public WeatherRecord getLatestOne() {
        return repository.findFirstByOrderByDateDesc()
                .orElseThrow(() -> new ResourceNotFoundException("Aucun enregistrement meteo disponible"));
    }

    /**
     * Les N derniers enregistrements meteo, tries par date ASC (utilisable comme historique).
     */
    public List<WeatherRecord> getLatest(int days) {
        List<WeatherRecord> desc = repository.findAllByOrderByDateDesc(PageRequest.of(0, days));
        List<WeatherRecord> asc = new ArrayList<>(desc);
        Collections.reverse(asc);
        return asc;
    }

    public WeatherRecord create(WeatherRecord record) {
        return repository.save(record);
    }

    public List<WeatherRecord> createBulk(List<WeatherRecord> records) {
        return repository.saveAll(records);
    }

    public long count() {
        return repository.count();
    }

    public LocalDate minDate() {
        return repository.findMinDate().orElse(null);
    }

    public LocalDate maxDate() {
        return repository.findMaxDate().orElse(null);
    }
}
