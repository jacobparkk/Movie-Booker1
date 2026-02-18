package com.movieapp.movie_website.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EncryptionService {

    private final EncryptionStrategy encryptionStrategy;

    // Secret key for encryption - should be stored in application.properties
    @Autowired
    public EncryptionService(@Value("${encryption.secret.key:MySecretKey12345}") String key) {
        // Default key for development
        this.encryptionStrategy = new AESEncryptionStrategy(key);
    }

    /**
     * Encrypts sensitive payment card data using AES encryption
     * 
     * @param data The plain text data to encrypt
     * @return Base64 encoded encrypted string
     */
    public String encrypt(String data) {
        return encryptionStrategy.encrypt(data);
    }

    /**
     * Decrypts encrypted payment card data
     * 
     * @param encryptedData Base64 encoded encrypted string
     * @return Decrypted plain text data
     */
    public String decrypt(String encryptedData) {
        return encryptionStrategy.decrypt(encryptedData);
    }

    /**
     * Masks a card number for display purposes (shows only last 4 digits)
     * Example: "1234567890123456" -> "************3456"
     */
    public String maskCardNumber(String cardNumber) {
        if (cardNumber == null || cardNumber.length() < 4) {
            return "****";
        }

        int visibleDigits = 4;
        int maskedLength = cardNumber.length() - visibleDigits;
        StringBuilder masked = new StringBuilder();

        for (int i = 0; i < maskedLength; i++) {
            masked.append("*");
        }
        masked.append(cardNumber.substring(maskedLength));

        return masked.toString();
    }

    /**
     * Masks CVV for display (shows all asterisks)
     * Example: "123" -> "***"
     */
    public String maskCVV(String cvv) {
        if (cvv == null || cvv.isEmpty()) {
            return "***";
        }

        StringBuilder masked = new StringBuilder();
        for (int i = 0; i < cvv.length(); i++) {
            masked.append("*");
        }
        return masked.toString();
    }
}