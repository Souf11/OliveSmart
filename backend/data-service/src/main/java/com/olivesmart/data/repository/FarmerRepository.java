package com.olivesmart.data.repository;

import com.olivesmart.data.entity.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FarmerRepository extends JpaRepository<Farmer, Long> {

    Optional<Farmer> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);
}
