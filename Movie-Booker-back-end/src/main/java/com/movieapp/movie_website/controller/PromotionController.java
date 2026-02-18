package com.movieapp.movie_website.controller;

import com.movieapp.movie_website.model.Promotion;
import com.movieapp.movie_website.repository.PromotionRepository;
import com.movieapp.movie_website.repository.UserRepository;
import com.movieapp.movie_website.service.EmailService;
import com.movieapp.movie_website.service.PromotionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/promotions")
@CrossOrigin(origins = "http://localhost:3000")
public class PromotionController {

    @Autowired
    private PromotionRepository promotionRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PromotionService promotionService;

    @GetMapping
    public ResponseEntity<List<Promotion>> getAllPromotions() {
        List<Promotion> promotions = promotionRepository.findAll();
        return ResponseEntity.ok(promotions);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPromotion(@RequestBody Promotion promotion) {
        Map<String, Object> response = new HashMap<>();
        try {
            Promotion savedPromotion = promotionRepository.save(promotion);
            response.put("success", true);
            response.put("message", "Promotion created successfully");
            response.put("promotion", savedPromotion);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to create promotion: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updatePromotion(@PathVariable Long id, @RequestBody Promotion promotion) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Promotion> existingPromotionOpt = promotionRepository.findById(id);
            
            if (existingPromotionOpt.isEmpty()) {
                response.put("success", false);
                response.put("message", "Promotion not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Promotion existingPromotion = existingPromotionOpt.get();
            
            // Update fields
            existingPromotion.setCode(promotion.getCode());
            existingPromotion.setDescription(promotion.getDescription());
            existingPromotion.setDiscountPercentage(promotion.getDiscountPercentage());
            existingPromotion.setValidFrom(promotion.getValidFrom());
            existingPromotion.setValidTo(promotion.getValidTo());

            Promotion updatedPromotion = promotionRepository.save(existingPromotion);
            
            response.put("success", true);
            response.put("message", "Promotion updated successfully");
            response.put("promotion", updatedPromotion);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update promotion: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deletePromotion(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (promotionRepository.existsById(id)) {
                promotionRepository.deleteById(id);
                response.put("success", true);
                response.put("message", "Promotion deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Promotion not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to delete promotion: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/admin/send-promotion")
    public ResponseEntity<String> sendPromotion(
            @RequestParam String promoCode,
            @RequestParam String description,
            @RequestParam String validUntil) {
        try {
            promotionService.sendPromotionToSubscribedUsers(promoCode, description, validUntil);
            return ResponseEntity.ok("Promotion sent successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to send promotion: " + e.getMessage());
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<Map<String, Object>> validatePromotion(@RequestParam String code) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Promotion> promotionOpt = promotionRepository.findByCodeIgnoreCase(code);

            if (promotionOpt.isEmpty()) {
                response.put("valid", false);
                response.put("message", "Invalid promotion code");
                return ResponseEntity.ok(response);
            }

            Promotion promotion = promotionOpt.get();
            java.sql.Date today = new java.sql.Date(System.currentTimeMillis());
            java.sql.Date validFrom = promotion.getValidFrom();
            java.sql.Date validTo = promotion.getValidTo();

            if (today.before(validFrom) || today.after(validTo)) {
                response.put("valid", false);
                response.put("message", "Promotion code has expired or is not yet valid");
                return ResponseEntity.ok(response);
            }

            response.put("valid", true);
            response.put("discountPercentage", promotion.getDiscountPercentage());
            response.put("message", "Valid promotion code");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("valid", false);
            response.put("message", "Error validating promotion: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

}