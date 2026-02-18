package com.movieapp.movie_website.controller;

import com.movieapp.movie_website.dto.PaymentCardRequest;
import com.movieapp.movie_website.model.PaymentCard;
import com.movieapp.movie_website.model.PasswordResetToken;
import com.movieapp.movie_website.model.User;
import com.movieapp.movie_website.repository.PasswordResetTokenRepository;
import com.movieapp.movie_website.service.UserService;
import com.movieapp.movie_website.service.EmailService;
import com.movieapp.movie_website.service.EncryptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private EncryptionService encryptionService;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    // TEST ENDPOINT - Remove this in production
    @GetMapping("/test-email")
    public ResponseEntity<Map<String, Object>> testEmail(@RequestParam String email) {
        Map<String, Object> response = new HashMap<>();
        try {
            System.out.println("=== EMAIL TEST STARTED ===");
            System.out.println("Attempting to send test email to: " + email);

            emailService.sendPasswordResetEmail(email, "TestUser", "test-token-123456");

            System.out.println("✅ Email sent successfully!");
            System.out.println("=== EMAIL TEST COMPLETED ===");

            response.put("success", true);
            response.put("message", "Test email sent successfully to " + email);
            response.put("details", "Check the email inbox (and spam folder) for: " + email);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("❌ EMAIL TEST FAILED");
            System.err.println("Error type: " + e.getClass().getName());
            System.err.println("Error message: " + e.getMessage());
            e.printStackTrace();
            System.err.println("=== EMAIL TEST COMPLETED WITH ERRORS ===");

            response.put("success", false);
            response.put("message", "Failed to send email");
            response.put("error", e.getMessage());
            response.put("errorType", e.getClass().getSimpleName());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Login endpoint
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest loginRequest) {
        Map<String, Object> response = new HashMap<>();

        // First check if user exists
        Optional<User> existingUser = userService.findByEmail(loginRequest.getEmail());

        if (existingUser.isPresent()) {
            User user = existingUser.get();

            // Check if account is inactive
            if (user.getAccountStatus() == User.AccountStatus.inactive) {
                response.put("success", false);
                response.put("message",
                        "Your account has been deactivated. Please contact support at CinemaEBook3r@gmail.com to reactivate your account.");
                response.put("accountStatus", "inactive");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            // Check if account is suspended
            if (user.getAccountStatus() == User.AccountStatus.suspended) {
                response.put("success", false);
                response.put("message",
                        "Your account has been suspended. Please contact support at CinemaEBook3r@gmail.com for assistance.");
                response.put("accountStatus", "suspended");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }
        }

        Optional<User> userOpt = userService.authenticate(loginRequest.getEmail(), loginRequest.getPassword());

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("user", createUserResponse(user));
            return ResponseEntity.ok(response);
        } else {
            // Check if user exists but password is wrong
            if (userService.existsByEmail(loginRequest.getEmail())) {
                response.put("success", false);
                response.put("message", "Invalid password");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            } else {
                // User doesn't exist
                response.put("success", false);
                response.put("message", "User not found");
                response.put("email", loginRequest.getEmail());
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        }
    }

    // Check if user exists endpoint
    @GetMapping("/check-user/{email}")
    public ResponseEntity<Map<String, Object>> checkUser(@PathVariable String email) {
        Map<String, Object> response = new HashMap<>();
        response.put("exists", userService.existsByEmail(email));
        return ResponseEntity.ok(response);
    }

    // Register endpoint
    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest registerRequest) {
        Map<String, Object> response = new HashMap<>();

        // Check if user already exists
        if (userService.existsByEmail(registerRequest.getEmail())) {
            response.put("success", false);
            response.put("message", "User with this email already exists");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }

        if (userService.existsByUsername(registerRequest.getUsername())) {
            response.put("success", false);
            response.put("message", "Username already taken");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }

        try {
            // Determine promotion preference
            User.ReceivePromotions promotionPref = User.ReceivePromotions.opt_out;
            if (registerRequest.getSubscribedToPromotions() != null && registerRequest.getSubscribedToPromotions()) {
                promotionPref = User.ReceivePromotions.opt_in;
            }

            User newUser = userService.createUser(
                    registerRequest.getUsername(),
                    registerRequest.getEmail(),
                    registerRequest.getPassword(),
                    registerRequest.getFirstName(),
                    registerRequest.getLastName(),
                    registerRequest.getPhone(),
                    registerRequest.getStreet(),
                    registerRequest.getCity(),
                    registerRequest.getState(),
                    registerRequest.getZipCode(),
                    promotionPref);

            // Save payment card if provided
            if (registerRequest.getPaymentCard() != null) {
                PaymentCardRequest paymentCard = registerRequest.getPaymentCard();
                System.out.println("Payment card received:");
                System.out.println("  Card Type: " + paymentCard.getCardType());
                System.out.println("  Card Number: " + paymentCard.getCardNumber());
                System.out.println("  Cardholder: " + paymentCard.getCardHolderName());
                System.out.println("  Expiry: " + paymentCard.getExpiryDate());

                // Only save if card number is provided
                if (paymentCard.getCardNumber() != null && !paymentCard.getCardNumber().isEmpty()) {
                    try {
                        PaymentCard savedCard = userService.saveOrUpdatePaymentCard(newUser.getId(), paymentCard);
                        System.out.println("Payment card saved successfully with ID: " + savedCard.getId());
                    } catch (Exception e) {
                        // Log the error but don't fail registration
                        System.err.println("Failed to save payment card during registration: " + e.getMessage());
                        e.printStackTrace();
                    }
                } else {
                    System.out.println("Payment card data present but no card number, skipping save");
                }
            } else {
                System.out.println("No payment card data in registration request");
            }

            // Send confirmation email
            try {
                emailService.sendRegistrationConfirmationEmail(
                        newUser.getEmail(),
                        newUser.getFirstName(),
                        newUser.getUsername());
                System.out.println("Confirmation email sent to: " + newUser.getEmail());
            } catch (Exception emailException) {
                // Log the error but don't fail registration
                System.err.println("Failed to send confirmation email: " + emailException.getMessage());
                emailException.printStackTrace();
            }

            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("user", createUserResponse(newUser));
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            System.err.println("Registration error: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Helper method to create user response without sensitive data
    private Map<String, Object> createUserResponse(User user) {
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", user.getId());
        userResponse.put("username", user.getUsername());
        userResponse.put("email", user.getEmail());
        userResponse.put("firstName", user.getFirstName());
        userResponse.put("lastName", user.getLastName());
        userResponse.put("phone", user.getPhone());
        userResponse.put("role", user.getRole());
        userResponse.put("accountStatus", user.getAccountStatus());
        userResponse.put("createdAt", user.getCreatedAt());
        userResponse.put("receivePromotions", user.getReceivePromotions());

        // Add billing address information
        Map<String, String> address = new HashMap<>();
        address.put("street", user.getStreet());
        address.put("city", user.getCity());
        address.put("state", user.getState());
        address.put("zipCode", user.getZipCode());
        userResponse.put("address", address);

        return userResponse;
    }

    // Fetch logged-in user's profile
    @GetMapping("/profile/{id}")
    public ResponseEntity<Map<String, Object>> getUserProfile(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        Optional<User> userOpt = userService.getUserById(id);

        if (userOpt.isPresent()) {
            response.put("success", true);
            response.put("user", createUserResponse(userOpt.get()));
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // Update logged-in user's profile safely
    @PutMapping("/profile/{id}")
    public ResponseEntity<Map<String, Object>> updateUserProfile(
            @PathVariable Long id,
            @RequestBody EditProfileRequest request) {

        Map<String, Object> response = new HashMap<>();

        // Get user before update to compare changes
        Optional<User> userBeforeUpdate = userService.getUserById(id);
        if (!userBeforeUpdate.isPresent()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        User userBefore = userBeforeUpdate.get();

        Optional<User> updatedUser = userService.updateUserProfile(
                id,
                request.getFirstName(),
                request.getLastName(),
                request.getPassword(),
                request.getPhone(),
                request.getStreet(),
                request.getCity(),
                request.getState(),
                request.getZipCode(),
                request.getReceivePromotions());

        if (updatedUser.isPresent()) {
            User user = updatedUser.get();

            // Build list of ACTUALLY changed fields for email
            StringBuilder changedFields = new StringBuilder();
            boolean hasChanges = false;

            if (request.getFirstName() != null && !request.getFirstName().equals(userBefore.getFirstName())) {
                changedFields.append("• First Name<br>");
                hasChanges = true;
            }
            if (request.getLastName() != null && !request.getLastName().equals(userBefore.getLastName())) {
                changedFields.append("• Last Name<br>");
                hasChanges = true;
            }
            if (request.getPassword() != null) {
                changedFields.append("• Password<br>");
                hasChanges = true;
            }
            if (request.getPhone() != null && !request.getPhone().equals(userBefore.getPhone())) {
                changedFields.append("• Phone Number<br>");
                hasChanges = true;
            }

            // Check if any address field actually changed
            boolean addressChanged = false;
            if (request.getStreet() != null && !request.getStreet().equals(userBefore.getStreet())) {
                addressChanged = true;
            }
            if (request.getCity() != null && !request.getCity().equals(userBefore.getCity())) {
                addressChanged = true;
            }
            if (request.getState() != null && !request.getState().equals(userBefore.getState())) {
                addressChanged = true;
            }
            if (request.getZipCode() != null && !request.getZipCode().equals(userBefore.getZipCode())) {
                addressChanged = true;
            }

            if (addressChanged) {
                changedFields.append("• Billing Address<br>");
                hasChanges = true;
            }

            if (request.getReceivePromotions() != null
                    && request.getReceivePromotions() != userBefore.getReceivePromotions()) {
                changedFields.append("• Promotion Preferences<br>");
                hasChanges = true;
            }

            // Only send email if there were actual changes
            if (hasChanges) {
                try {
                    emailService.sendProfileChangeNotificationEmail(
                            user.getEmail(),
                            user.getFirstName(),
                            user.getUsername(),
                            changedFields.toString());
                    System.out.println("Profile change notification email sent to: " + user.getEmail());
                } catch (Exception emailException) {
                    // Log the error but don't fail the profile update
                    System.err.println(
                            "Failed to send profile change notification email: " + emailException.getMessage());
                    emailException.printStackTrace();
                }
            } else {
                System.out.println("No actual changes detected, skipping notification email");
            }

            response.put("success", true);
            response.put("message", "Profile updated successfully");
            response.put("user", createUserResponse(user));
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    // DTO for edit profile
    public static class EditProfileRequest {
        private String firstName;
        private String lastName;
        private String password;
        private String phone;
        private String street;
        private String city;
        private String state;
        private String zipCode;
        private User.ReceivePromotions receivePromotions;

        public String getFirstName() {
            return firstName;
        }

        public void setFirstName(String firstName) {
            this.firstName = firstName;
        }

        public String getLastName() {
            return lastName;
        }

        public void setLastName(String lastName) {
            this.lastName = lastName;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getStreet() {
            return street;
        }

        public void setStreet(String street) {
            this.street = street;
        }

        public String getCity() {
            return city;
        }

        public void setCity(String city) {
            this.city = city;
        }

        public String getState() {
            return state;
        }

        public void setState(String state) {
            this.state = state;
        }

        public String getZipCode() {
            return zipCode;
        }

        public void setZipCode(String zipCode) {
            this.zipCode = zipCode;
        }

        public User.ReceivePromotions getReceivePromotions() {
            return receivePromotions;
        }

        public void setReceivePromotions(User.ReceivePromotions receivePromotions) {
            this.receivePromotions = receivePromotions;
        }
    }

    public static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }

    public static class RegisterRequest {
        private String username;
        private String email;
        private String password;
        private String firstName;
        private String lastName;
        private String phone;
        private String street;
        private String city;
        private String state;
        private String zipCode;

        // Optional payment card information
        private PaymentCardRequest paymentCard;

        // Promotion preferences
        private Boolean subscribedToPromotions;

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getFirstName() {
            return firstName;
        }

        public void setFirstName(String firstName) {
            this.firstName = firstName;
        }

        public String getLastName() {
            return lastName;
        }

        public void setLastName(String lastName) {
            this.lastName = lastName;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getStreet() {
            return street;
        }

        public void setStreet(String street) {
            this.street = street;
        }

        public String getCity() {
            return city;
        }

        public void setCity(String city) {
            this.city = city;
        }

        public String getState() {
            return state;
        }

        public void setState(String state) {
            this.state = state;
        }

        public String getZipCode() {
            return zipCode;
        }

        public void setZipCode(String zipCode) {
            this.zipCode = zipCode;
        }

        public PaymentCardRequest getPaymentCard() {
            return paymentCard;
        }

        public void setPaymentCard(PaymentCardRequest paymentCard) {
            this.paymentCard = paymentCard;
        }

        public Boolean getSubscribedToPromotions() {
            return subscribedToPromotions;
        }

        public void setSubscribedToPromotions(Boolean subscribedToPromotions) {
            this.subscribedToPromotions = subscribedToPromotions;
        }
    }

    // Admin endpoints for user management
    @GetMapping("/admin/users")
    public ResponseEntity<Map<String, Object>> getAllUsers() {
        Map<String, Object> response = new HashMap<>();
        try {
            var users = userService.getAllUsers();
            response.put("success", true);
            response.put("users", users.stream().map(this::createUserResponse).toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch users: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @DeleteMapping("/admin/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            boolean deleted = userService.deleteUser(id);
            if (deleted) {
                response.put("success", true);
                response.put("message", "User deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to delete user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/admin/users/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(@PathVariable Long id,
            @RequestBody UpdateUserRequest updateRequest) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<User> updatedUser = userService.updateUser(id, updateRequest);
            if (updatedUser.isPresent()) {
                response.put("success", true);
                response.put("message", "User updated successfully");
                response.put("user", createUserResponse(updatedUser.get()));
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Update User Request DTO
    public static class UpdateUserRequest {
        private String username;
        private String email;
        private String firstName;
        private String lastName;
        private User.Role role;
        private User.AccountStatus accountStatus;

        // Getters and setters
        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getFirstName() {
            return firstName;
        }

        public void setFirstName(String firstName) {
            this.firstName = firstName;
        }

        public String getLastName() {
            return lastName;
        }

        public void setLastName(String lastName) {
            this.lastName = lastName;
        }

        public User.Role getRole() {
            return role;
        }

        public void setRole(User.Role role) {
            this.role = role;
        }

        public User.AccountStatus getAccountStatus() {
            return accountStatus;
        }

        public void setAccountStatus(User.AccountStatus accountStatus) {
            this.accountStatus = accountStatus;
        }
    }

    @GetMapping("/profile/{id}/payment-card")
    public ResponseEntity<?> getPaymentCard(@PathVariable Long id) {
        try {
            Optional<PaymentCard> cardOpt = userService.getPaymentCard(id);
            if (cardOpt.isPresent()) {
                PaymentCard card = cardOpt.get();

                // Create a response map with decrypted/masked data
                Map<String, Object> cardResponse = new HashMap<>();
                cardResponse.put("id", card.getId());
                cardResponse.put("cardType", card.getCardType());
                cardResponse.put("cardHolderName", card.getCardHolderName());
                cardResponse.put("expiryDate", card.getExpiryDate());

                // Decrypt and mask the card number (show only last 4 digits)
                String decryptedCardNumber = encryptionService.decrypt(card.getCardNumber());
                cardResponse.put("cardNumber", encryptionService.maskCardNumber(decryptedCardNumber));
                cardResponse.put("cardNumberFull", decryptedCardNumber); // Send full for editing

                // Decrypt CVV for editing
                String decryptedCvv = encryptionService.decrypt(card.getCvv());
                cardResponse.put("cvv", decryptedCvv); // Send for editing
                cardResponse.put("cvvMasked", encryptionService.maskCVV(decryptedCvv)); // For display

                return ResponseEntity.ok(cardResponse);
            } else {
                return ResponseEntity.ok().body(null);
            }
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving payment card: " + e.getMessage());
        }
    }

    // Get all payment cards for a user
    @GetMapping("/profile/{id}/payment-cards")
    public ResponseEntity<?> getAllPaymentCards(@PathVariable Long id) {
        try {
            java.util.List<PaymentCard> cards = userService.getAllPaymentCards(id);
            java.util.List<Map<String, Object>> cardResponses = new java.util.ArrayList<>();

            for (PaymentCard card : cards) {
                Map<String, Object> cardResponse = new HashMap<>();
                cardResponse.put("id", card.getId());
                cardResponse.put("cardType", card.getCardType());
                cardResponse.put("cardHolderName", card.getCardHolderName());
                cardResponse.put("expiryDate", card.getExpiryDate());

                // Decrypt and mask the card number (show only last 4 digits)
                String decryptedCardNumber = encryptionService.decrypt(card.getCardNumber());
                cardResponse.put("cardNumber", encryptionService.maskCardNumber(decryptedCardNumber));
                cardResponse.put("cardNumberFull", decryptedCardNumber); // Send full for editing

                // Decrypt CVV for editing
                String decryptedCvv = encryptionService.decrypt(card.getCvv());
                cardResponse.put("cvv", decryptedCvv); // Send for editing
                cardResponse.put("cvvMasked", encryptionService.maskCVV(decryptedCvv)); // For display
                
                // Add billing address fields
                cardResponse.put("billingStreet", card.getBillingStreet());
                cardResponse.put("billingCity", card.getBillingCity());
                cardResponse.put("billingState", card.getBillingState());
                cardResponse.put("billingZipCode", card.getBillingZipCode());

                cardResponses.add(cardResponse);
            }

            return ResponseEntity.ok(cardResponses);
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving payment cards: " + e.getMessage());
        }
    }

    // Add a new payment card
    @PostMapping("/profile/{id}/payment-cards")
    public ResponseEntity<?> addPaymentCard(@PathVariable Long id, @RequestBody PaymentCardRequest request) {
        try {
            // Get user info for email notification
            Optional<User> userOpt = userService.getUserById(id);

            PaymentCard newCard = userService.addPaymentCard(id, request);

            // Send security notification email
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                try {
                    emailService.sendProfileChangeNotificationEmail(
                            user.getEmail(),
                            user.getFirstName(),
                            user.getUsername(),
                            "• Payment Card Added");
                    System.out.println("Payment card add notification email sent to: " + user.getEmail());
                } catch (Exception emailException) {
                    System.err.println(
                            "Failed to send payment card add notification email: " + emailException.getMessage());
                    emailException.printStackTrace();
                }
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Payment card added successfully");
            response.put("cardId", newCard.getId());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    // Update a specific payment card
    @PutMapping("/profile/{userId}/payment-cards/{cardId}")
    public ResponseEntity<?> updateSpecificPaymentCard(@PathVariable Long userId, @PathVariable Long cardId,
            @RequestBody PaymentCardRequest request) {
        try {
            // Get user info for email notification
            Optional<User> userOpt = userService.getUserById(userId);

            PaymentCard updatedCard = userService.updatePaymentCard(cardId, request);

            // Send security notification email
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                try {
                    emailService.sendProfileChangeNotificationEmail(
                            user.getEmail(),
                            user.getFirstName(),
                            user.getUsername(),
                            "• Payment Card Information");
                    System.out.println("Payment card change notification email sent to: " + user.getEmail());
                } catch (Exception emailException) {
                    System.err.println(
                            "Failed to send payment card change notification email: " + emailException.getMessage());
                    emailException.printStackTrace();
                }
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Payment card updated successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    // Delete a specific payment card
    @DeleteMapping("/profile/{userId}/payment-cards/{cardId}")
    public ResponseEntity<?> deletePaymentCard(@PathVariable Long userId, @PathVariable Long cardId) {
        try {
            // Get user info for email notification
            Optional<User> userOpt = userService.getUserById(userId);

            userService.deletePaymentCard(cardId, userId);

            // Send security notification email
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                try {
                    emailService.sendProfileChangeNotificationEmail(
                            user.getEmail(),
                            user.getFirstName(),
                            user.getUsername(),
                            "• Payment Card Removed");
                    System.out.println("Payment card removal notification email sent to: " + user.getEmail());
                } catch (Exception emailException) {
                    System.err.println(
                            "Failed to send payment card removal notification email: " + emailException.getMessage());
                    emailException.printStackTrace();
                }
            }

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Payment card deleted successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/profile/{id}/payment-card")
    public ResponseEntity<?> updatePaymentCard(@PathVariable Long id,
            @RequestBody PaymentCardRequest request) {
        try {
            // Get user info for email notification
            Optional<User> userOpt = userService.getUserById(id);

            PaymentCard updatedCard = userService.saveOrUpdatePaymentCard(id, request);

            // Send security notification email
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                try {
                    emailService.sendProfileChangeNotificationEmail(
                            user.getEmail(),
                            user.getFirstName(),
                            user.getUsername(),
                            "• Payment Card Information");
                    System.out.println("Payment card change notification email sent to: " + user.getEmail());
                } catch (Exception emailException) {
                    // Log the error but don't fail the update
                    System.err.println(
                            "Failed to send payment card change notification email: " + emailException.getMessage());
                    emailException.printStackTrace();
                }
            }

            return ResponseEntity.ok(updatedCard);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    // Forgot Password endpoint
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        Map<String, Object> response = new HashMap<>();

        System.out.println("=== FORGOT PASSWORD REQUEST RECEIVED ===");
        System.out.println("Email requested: " + request.getEmail());

        try {
            Optional<User> userOpt = userService.findByEmail(request.getEmail());

            if (!userOpt.isPresent()) {
                System.out.println("⚠️ User not found with email: " + request.getEmail());
                // For security, don't reveal if email exists or not
                response.put("success", true);
                response.put("message",
                        "If an account exists with this email, you will receive a password reset link shortly.");
                return ResponseEntity.ok(response);
            }

            User user = userOpt.get();
            System.out.println("✅ User found: " + user.getFirstName() + " " + user.getLastName());

            // Delete any existing tokens for this user
            System.out.println("🗑️ Deleting existing tokens for user...");
            deleteExistingTokens(user.getEmail());

            // Generate a unique token
            String token = UUID.randomUUID().toString();
            LocalDateTime expiryDate = LocalDateTime.now().plusHours(1); // 1 hour expiry
            System.out.println("🔑 Generated token: " + token);
            System.out.println("⏰ Token expires at: " + expiryDate);

            // Save token to database
            System.out.println("💾 Saving token to database...");
            PasswordResetToken resetToken = new PasswordResetToken(token, user.getEmail(), expiryDate);
            passwordResetTokenRepository.save(resetToken);
            System.out.println("✅ Token saved to database");

            // Send email
            System.out.println("📧 Attempting to send password reset email...");
            emailService.sendPasswordResetEmail(user.getEmail(), user.getFirstName(), token);
            System.out.println("✅ Password reset email sent successfully to: " + user.getEmail());
            System.out.println("=== FORGOT PASSWORD REQUEST COMPLETED SUCCESSFULLY ===");

            response.put("success", true);
            response.put("message",
                    "If an account exists with this email, you will receive a password reset link shortly.");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("❌ ERROR IN FORGOT PASSWORD");
            System.err.println("Error type: " + e.getClass().getName());
            System.err.println("Error message: " + e.getMessage());
            e.printStackTrace();
            System.err.println("=== FORGOT PASSWORD REQUEST FAILED ===");

            response.put("success", false);
            response.put("message", "An error occurred. Please try again later.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Reset Password endpoint
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody ResetPasswordRequest request) {
        Map<String, Object> response = new HashMap<>();

        try {
            Optional<PasswordResetToken> tokenOpt = passwordResetTokenRepository.findByToken(request.getToken());

            if (!tokenOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Invalid or expired reset token.");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            PasswordResetToken resetToken = tokenOpt.get();

            // Check if token is valid
            if (!resetToken.isValid()) {
                response.put("success", false);
                response.put("message", resetToken.isUsed() ? "This reset link has already been used."
                        : "This reset link has expired.");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            // Find user and update password
            Optional<User> userOpt = userService.findByEmail(resetToken.getUserEmail());
            if (!userOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "User not found.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            User user = userOpt.get();

            // Update password
            userService.updateUserProfile(
                    user.getId(),
                    null, // firstName
                    null, // lastName
                    request.getNewPassword(), // password
                    null, // phone
                    null, // street
                    null, // city
                    null, // state
                    null, // zipCode
                    null // receivePromotions
            );

            // Mark token as used
            resetToken.setUsed(true);
            passwordResetTokenRepository.save(resetToken);

            System.out.println("Password reset successful for user: " + user.getEmail());

            response.put("success", true);
            response.put("message",
                    "Your password has been successfully reset. You can now log in with your new password.");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.err.println("Error in reset password: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", "An error occurred. Please try again later.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Helper method to delete existing tokens
    @Transactional
    private void deleteExistingTokens(String email) {
        try {
            passwordResetTokenRepository.deleteByUserEmail(email);
        } catch (Exception e) {
            System.err.println("Error deleting existing tokens: " + e.getMessage());
        }
    }

    // DTO for forgot password
    public static class ForgotPasswordRequest {
        private String email;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }
    }

    // DTO for reset password
    public static class ResetPasswordRequest {
        private String token;
        private String newPassword;

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}