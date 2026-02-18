package com.movieapp.movie_website.controller;

import com.movieapp.movie_website.model.PricingSetting;
import com.movieapp.movie_website.service.PricingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/pricing")
@CrossOrigin(origins = "http://localhost:3000")
public class PricingController {
    
    @Autowired
    private PricingService pricingService;
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllPricing() {
        try {
            List<PricingSetting> pricingSettings = pricingService.getAllPricingSettings();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", pricingSettings);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to fetch pricing settings: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
    
    @PutMapping("/{key}")
    public ResponseEntity<Map<String, Object>> updatePricingSetting(
            @PathVariable String key,
            @RequestBody Map<String, Object> request) {
        try {
            BigDecimal value = new BigDecimal(request.get("value").toString());
            Long updatedBy = request.get("updatedBy") != null ? 
                Long.parseLong(request.get("updatedBy").toString()) : null;
            
            PricingSetting updatedSetting = pricingService.updatePricingSetting(key, value, updatedBy);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Pricing setting updated successfully");
            response.put("data", updatedSetting);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to update pricing setting: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
    
    @PutMapping("/batch")
    public ResponseEntity<Map<String, Object>> updateMultiplePricing(
            @RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> pricingData = (Map<String, Object>) request.get("pricing");
            Long updatedBy = request.get("updatedBy") != null ? 
                Long.parseLong(request.get("updatedBy").toString()) : null;
            
            Map<String, BigDecimal> pricingUpdates = new HashMap<>();
            for (Map.Entry<String, Object> entry : pricingData.entrySet()) {
                pricingUpdates.put(entry.getKey(), new BigDecimal(entry.getValue().toString()));
            }
            
            Map<String, PricingSetting> updatedSettings = 
                pricingService.updateMultiplePricing(pricingUpdates, updatedBy);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Pricing settings updated successfully");
            response.put("data", updatedSettings);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to update pricing settings: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
