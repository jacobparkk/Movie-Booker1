package com.movieapp.movie_website.service;

import com.movieapp.movie_website.dto.PaymentCardRequest;
import com.movieapp.movie_website.model.PaymentCard;
import com.movieapp.movie_website.model.User;
import com.movieapp.movie_website.repository.PaymentCardRepository;
import com.movieapp.movie_website.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EncryptionService encryptionService;

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public User createUser(String username, String email, String password, String firstName, String lastName,
            String phone, String street, String city, String state, String zipCode,
            User.ReceivePromotions receivePromotions) {
        // Hash the password
        String hashedPassword = hashPassword(password);

        User user = new User(username, email, hashedPassword, firstName, lastName);
        user.setAccountStatus(User.AccountStatus.active);
        user.setPhone(phone);
        user.setStreet(street);
        user.setCity(city);
        user.setState(state);
        user.setZipCode(zipCode);
        user.setReceivePromotions(receivePromotions != null ? receivePromotions : User.ReceivePromotions.opt_out);

        return userRepository.save(user);
    }

    public boolean validatePassword(User user, String password) {
        return hashPassword(password).equals(user.getPasswordHash());
    }

    public Optional<User> authenticate(String email, String password) {
        Optional<User> userOpt = findByEmail(email);
        if (userOpt.isPresent() && validatePassword(userOpt.get(), password)) {
            return userOpt;
        }
        return Optional.empty();
    }

    // Admin methods for user management
    public java.util.List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public boolean deleteUser(Long userId) {
        if (userRepository.existsById(userId)) {
            userRepository.deleteById(userId);
            return true;
        }
        return false;
    }

    public Optional<User> updateUser(Long userId, Object updateRequest) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();

            // Use reflection or casting to update user fields
            // For simplicity, we'll use a basic approach
            try {
                // This is a simplified update - in production, use proper mapping
                java.lang.reflect.Method[] methods = updateRequest.getClass().getMethods();
                for (java.lang.reflect.Method method : methods) {
                    if (method.getName().startsWith("get") && !method.getName().equals("getClass")) {
                        Object value = method.invoke(updateRequest);
                        if (value != null) {
                            String fieldName = method.getName().substring(3);
                            String setterName = "set" + fieldName;
                            try {
                                java.lang.reflect.Method setter = user.getClass().getMethod(setterName,
                                        value.getClass());
                                setter.invoke(user, value);
                            } catch (Exception e) {
                                // Ignore if setter doesn't exist or type mismatch
                            }
                        }
                    }
                }
                return Optional.of(userRepository.save(user));
            } catch (Exception e) {
                throw new RuntimeException("Failed to update user", e);
            }
        }
        return Optional.empty();
    }

    // Simple password hashing (use BCrypt in production)
    private String hashPassword(String password) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : hashedBytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Error hashing password", e);
        }
    }

    // Fetch user by ID
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> updateUserProfile(Long userId, String firstName, String lastName, String password,
            String phone, String street, String city, String state, String zipCode,
            User.ReceivePromotions receivePromotions) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (firstName != null)
                user.setFirstName(firstName);
            if (lastName != null)
                user.setLastName(lastName);
            if (password != null)
                user.setPasswordHash(hashPassword(password));
            if (phone != null)
                user.setPhone(phone);
            if (street != null)
                user.setStreet(street);
            if (city != null)
                user.setCity(city);
            if (state != null)
                user.setState(state);
            if (zipCode != null)
                user.setZipCode(zipCode);
            if (receivePromotions != null)
                user.setReceivePromotions(receivePromotions);
            return Optional.of(userRepository.save(user));
        }
        return Optional.empty();
    }

    @Autowired
    private PaymentCardRepository paymentCardRepository;

    public Optional<PaymentCard> getPaymentCard(Long userId) {
        return paymentCardRepository.findByUser_Id(userId);
    }

    public List<PaymentCard> getAllPaymentCards(Long userId) {
        return paymentCardRepository.findAllByUser_Id(userId);
    }

    public PaymentCard addPaymentCard(Long userId, PaymentCardRequest request) {
        System.out.println("addPaymentCard called for user: " + userId);

        // Check if user already has 3 cards
        long cardCount = paymentCardRepository.countByUser_Id(userId);
        if (cardCount >= 3) {
            throw new RuntimeException("Maximum of 3 payment cards allowed per user");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PaymentCard card = new PaymentCard();
        card.setUser(user);
        card.setCardType(request.getCardType());

        // Encrypt sensitive data before storing
        String encryptedCardNumber = encryptionService.encrypt(request.getCardNumber());
        String encryptedCvv = encryptionService.encrypt(request.getCvv());

        card.setCardNumber(encryptedCardNumber);
        card.setCardHolderName(request.getCardHolderName());
        card.setExpiryDate(request.getExpiryDate());
        card.setCvv(encryptedCvv);
        
        // Set billing address fields
        card.setBillingStreet(request.getBillingStreet());
        card.setBillingCity(request.getBillingCity());
        card.setBillingState(request.getBillingState());
        card.setBillingZipCode(request.getBillingZipCode());

        PaymentCard savedCard = paymentCardRepository.save(card);
        System.out.println("Payment card added with ID: " + savedCard.getId() + " (card data encrypted)");
        return savedCard;
    }

    public PaymentCard updatePaymentCard(Long cardId, PaymentCardRequest request) {
        System.out.println("updatePaymentCard called for card: " + cardId);

        PaymentCard card = paymentCardRepository.findById(cardId)
                .orElseThrow(() -> new RuntimeException("Payment card not found"));

        System.out.println("Updating payment card fields:");
        System.out.println("  Card Type: " + request.getCardType());
        System.out.println("  Card Number: [ENCRYPTED]");
        System.out.println("  Cardholder: " + request.getCardHolderName());
        System.out.println("  Expiry Date: " + request.getExpiryDate());
        System.out.println("  CVV: [ENCRYPTED]");

        card.setCardType(request.getCardType());

        // Encrypt sensitive data before storing
        String encryptedCardNumber = encryptionService.encrypt(request.getCardNumber());
        String encryptedCvv = encryptionService.encrypt(request.getCvv());

        card.setCardNumber(encryptedCardNumber);
        card.setCardHolderName(request.getCardHolderName());
        card.setExpiryDate(request.getExpiryDate());
        card.setCvv(encryptedCvv);
        
        // Update billing address fields
        card.setBillingStreet(request.getBillingStreet());
        card.setBillingCity(request.getBillingCity());
        card.setBillingState(request.getBillingState());
        card.setBillingZipCode(request.getBillingZipCode());

        PaymentCard savedCard = paymentCardRepository.save(card);
        System.out.println("Payment card updated with ID: " + savedCard.getId() + " (card data encrypted)");
        return savedCard;
    }

    public void deletePaymentCard(Long cardId, Long userId) {
        PaymentCard card = paymentCardRepository.findById(cardId)
                .orElseThrow(() -> new RuntimeException("Payment card not found"));

        // Verify card belongs to user
        if (!card.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: Card does not belong to user");
        }

        paymentCardRepository.deleteById(cardId);
        System.out.println("Payment card deleted with ID: " + cardId);
    }

    public PaymentCard saveOrUpdatePaymentCard(Long userId, PaymentCardRequest request) {
        System.out.println("saveOrUpdatePaymentCard called for user: " + userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PaymentCard card = paymentCardRepository.findByUser_Id(userId)
                .orElse(new PaymentCard());

        System.out.println("Setting payment card fields:");
        System.out.println("  Card Type: " + request.getCardType());
        System.out.println("  Card Number: [ENCRYPTED]");
        System.out.println("  Cardholder: " + request.getCardHolderName());
        System.out.println("  Expiry Date: " + request.getExpiryDate());
        System.out.println("  CVV: [ENCRYPTED]");

        card.setUser(user);
        card.setCardType(request.getCardType());

        // Encrypt sensitive data before storing
        String encryptedCardNumber = encryptionService.encrypt(request.getCardNumber());
        String encryptedCvv = encryptionService.encrypt(request.getCvv());

        card.setCardNumber(encryptedCardNumber);
        card.setCardHolderName(request.getCardHolderName());
        card.setExpiryDate(request.getExpiryDate());
        card.setCvv(encryptedCvv);
        
        // Set billing address fields
        card.setBillingStreet(request.getBillingStreet());
        card.setBillingCity(request.getBillingCity());
        card.setBillingState(request.getBillingState());
        card.setBillingZipCode(request.getBillingZipCode());

        PaymentCard savedCard = paymentCardRepository.save(card);
        System.out.println("Payment card saved with ID: " + savedCard.getId() + " (card data encrypted)");
        return savedCard;
    }
}