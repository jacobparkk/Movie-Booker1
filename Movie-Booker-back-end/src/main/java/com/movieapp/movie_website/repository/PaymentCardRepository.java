package com.movieapp.movie_website.repository;

import com.movieapp.movie_website.model.PaymentCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentCardRepository extends JpaRepository<PaymentCard, Long> {
    Optional<PaymentCard> findByUser_Id(Long userId);

    List<PaymentCard> findAllByUser_Id(Long userId);

    long countByUser_Id(Long userId);
}
