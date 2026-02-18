package com.movieapp.movie_website.service;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;

public class AESEncryptionStrategy implements EncryptionStrategy {

    private static final String ALGO = "AES";
    private final SecretKeySpec key;

    public AESEncryptionStrategy(String secretKey) {
        this.key = buildKey(secretKey);
    }

    /**
     * Encrypts sensitive payment card data using AES encryption
     * @param data The plain text data to encrypt
     * @return Base64 encoded encrypted string
     */
    @Override
    public String encrypt(String data) {
        try {
            if (data == null || data.isEmpty()) return data;

            Cipher cipher = Cipher.getInstance(ALGO);
            cipher.init(Cipher.ENCRYPT_MODE, key);

            byte[] encrypted = cipher.doFinal(data.getBytes("UTF-8"));
            return Base64.getEncoder().encodeToString(encrypted);

        } catch (Exception e) {
            throw new RuntimeException("Error encrypting data", e);
        }
    }

    /**
     * Decrypts encrypted payment card data
     * @param encryptedData Base64 encoded encrypted string
     * @return Decrypted plain text data
     */
    @Override
    public String decrypt(String encryptedData) {
        try {
            if (encryptedData == null || encryptedData.isEmpty()) return encryptedData;

            Cipher cipher = Cipher.getInstance(ALGO);
            cipher.init(Cipher.DECRYPT_MODE, key);

            byte[] decoded = Base64.getDecoder().decode(encryptedData);
            byte[] decrypted = cipher.doFinal(decoded);

            return new String(decrypted, "UTF-8");

        } catch (Exception e) {
            throw new RuntimeException("Error decrypting data", e);
        }
    }

    /**
     * Generates a SecretKeySpec from the secret key string
     * Ensures the key is exactly 16 bytes for AES-128
     */
    private SecretKeySpec buildKey(String secret) {
        try {
            byte[] fixedKey = new byte[16];
            byte[] keyBytes = secret.getBytes("UTF-8");

            System.arraycopy(keyBytes, 0, fixedKey, 0, Math.min(keyBytes.length, fixedKey.length));
            return new SecretKeySpec(fixedKey, ALGO);

        } catch (Exception e) {
            throw new RuntimeException("Error creating AES key", e);
        }
    }
}