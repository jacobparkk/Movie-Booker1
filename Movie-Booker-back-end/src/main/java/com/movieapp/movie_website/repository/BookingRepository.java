package com.movieapp.movie_website.repository;

import com.movieapp.movie_website.model.Booking;
import com.movieapp.movie_website.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Find all bookings for a specific user
    List<Booking> findByUser(User user);

    // Find all bookings for a specific user by user ID
    List<Booking> findByUserId(Long userId);

    // Find bookings by user ID with eager loading of user, showtime, movie, and
    // tickets
    @Query("SELECT b FROM Booking b " +
            "LEFT JOIN FETCH b.user u " +
            "LEFT JOIN FETCH b.showtime s " +
            "LEFT JOIN FETCH s.movie m " +
            "LEFT JOIN FETCH b.tickets t " +
            "WHERE u.id = :userId " +
            "ORDER BY b.bookingDate DESC")
    List<Booking> findByUserIdWithDetails(@Param("userId") Long userId);

    // Find bookings by status
    List<Booking> findByStatus(Booking.BookingStatus status);
}