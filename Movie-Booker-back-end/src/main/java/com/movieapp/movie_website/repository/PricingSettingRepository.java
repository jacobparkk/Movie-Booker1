package com.movieapp.movie_website.repository;

import com.movieapp.movie_website.model.PricingSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PricingSettingRepository extends JpaRepository<PricingSetting, Long> {
    Optional<PricingSetting> findBySettingKey(String settingKey);
}
