package com.movieapp.movie_website.service;

import com.movieapp.movie_website.model.Promotion;
import com.movieapp.movie_website.model.User;
import com.movieapp.movie_website.repository.PromotionRepository;
import com.movieapp.movie_website.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import java.util.List;

@Service
public class PromotionService {

    @Autowired
    private PromotionRepository promotionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    /**
     * Send promotion email to every user who has opted in.
     */
    public void sendPromotionToSubscribedUsers(String promoCode, String description, String validUntil) {
        // Fetch the promotion to get discount percentage
        Promotion promotion = promotionRepository.findByCodeIgnoreCase(promoCode)
                .orElseThrow(() -> new RuntimeException("Promotion not found: " + promoCode));
        
        // Get all users who opted in for promotions
        List<User> subscribedUsers = userRepository.findByReceivePromotions(User.ReceivePromotions.opt_in);

        for (User user : subscribedUsers) {
            try {
                emailService.sendPromotionEmail(
                        user.getEmail(),
                        promoCode,
                        description,
                        validUntil,
                        promotion.getDiscountPercentage().intValue()
                );
            } catch (MessagingException e) {
                // Log the error but continue sending to other users
                System.err.println("Failed to send promo email to: " + user.getEmail());
                e.printStackTrace();
            }
        }

        System.out.println("Promotion emails sent to " + subscribedUsers.size() + " users");
    }
}