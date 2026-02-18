package com.movieapp.movie_website.service;

import com.movieapp.movie_website.model.PricingSetting;
import com.movieapp.movie_website.repository.PricingSettingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PricingService {
    
    @Autowired
    private PricingSettingRepository pricingSettingRepository;
    
    public List<PricingSetting> getAllPricingSettings() {
        return pricingSettingRepository.findAll();
    }
    
    public PricingSetting updatePricingSetting(String key, BigDecimal value, Long updatedBy) {
        PricingSetting setting = pricingSettingRepository.findBySettingKey(key)
            .orElseThrow(() -> new RuntimeException("Pricing setting not found: " + key));
        
        setting.setSettingValue(value);
        setting.setUpdatedBy(updatedBy);
        
        return pricingSettingRepository.save(setting);
    }
    
    public Map<String, BigDecimal> getPricingMap() {
        List<PricingSetting> settings = pricingSettingRepository.findAll();
        return settings.stream()
            .collect(Collectors.toMap(
                PricingSetting::getSettingKey,
                PricingSetting::getSettingValue
            ));
    }
    
    public Map<String, PricingSetting> updateMultiplePricing(Map<String, BigDecimal> pricingUpdates, Long updatedBy) {
        Map<String, PricingSetting> updatedSettings = new HashMap<>();
        
        for (Map.Entry<String, BigDecimal> entry : pricingUpdates.entrySet()) {
            String key = entry.getKey();
            BigDecimal value = entry.getValue();
            
            PricingSetting setting = updatePricingSetting(key, value, updatedBy);
            updatedSettings.put(key, setting);
        }
        
        return updatedSettings;
    }
}
