package com.movieapp.movie_website.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.sql.Timestamp;

@Entity
@Table(name = "pricing_settings")
public class PricingSetting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "setting_key", unique = true, nullable = false, length = 50)
    private String settingKey;
    
    @Column(name = "setting_value", nullable = false, precision = 6, scale = 2)
    private BigDecimal settingValue;
    
    @Column(length = 255)
    private String description;
    
    @Column(name = "updated_at")
    private Timestamp updatedAt;
    
    @Column(name = "updated_by")
    private Long updatedBy;
    
    // Constructors
    public PricingSetting() {}
    
    public PricingSetting(String settingKey, BigDecimal settingValue, String description) {
        this.settingKey = settingKey;
        this.settingValue = settingValue;
        this.description = description;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getSettingKey() {
        return settingKey;
    }
    
    public void setSettingKey(String settingKey) {
        this.settingKey = settingKey;
    }
    
    public BigDecimal getSettingValue() {
        return settingValue;
    }
    
    public void setSettingValue(BigDecimal settingValue) {
        this.settingValue = settingValue;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public Timestamp getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(Timestamp updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public Long getUpdatedBy() {
        return updatedBy;
    }
    
    public void setUpdatedBy(Long updatedBy) {
        this.updatedBy = updatedBy;
    }
}
