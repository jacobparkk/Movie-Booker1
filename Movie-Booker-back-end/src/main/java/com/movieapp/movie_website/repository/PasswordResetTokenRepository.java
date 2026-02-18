package com.movieapp.movie_website.repository;

import com.movieapp.movie_website.model.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByToken(String token);

    Optional<PasswordResetToken> findByUserEmail(String userEmail);

    void deleteByUserEmail(String userEmail);

    void deleteByExpiryDateBefore(LocalDateTime date);
}
