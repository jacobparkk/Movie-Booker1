package com.movieapp.movie_website.service;

import com.movieapp.movie_website.model.Booking;
import com.movieapp.movie_website.model.User;
import com.movieapp.movie_website.model.Showtime;
import com.movieapp.movie_website.model.Ticket;
import com.movieapp.movie_website.model.Promotion;
import com.movieapp.movie_website.dto.BookingResponse;
import com.movieapp.movie_website.repository.BookingRepository;
import com.movieapp.movie_website.repository.UserRepository;
import com.movieapp.movie_website.repository.ShowtimeRepository;
import com.movieapp.movie_website.repository.PromotionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import jakarta.mail.MessagingException;
import java.util.stream.Collectors;


@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ShowtimeRepository showtimeRepository;

    @Autowired
    private PromotionRepository promotionRepository;

    @Autowired
    private EmailService emailService;

    // Create a new booking
    public Booking createBooking(Long userId, Long showtimeId, BigDecimal totalPrice, List<Ticket> tickets, String promotionCode) {
        Optional<User> user = userRepository.findById(userId);
        Optional<Showtime> showtime = showtimeRepository.findById(showtimeId);

        if (user.isEmpty()) {
            throw new RuntimeException("User not found with ID: " + userId);
        }
        if (showtime.isEmpty()) {
            throw new RuntimeException("Showtime not found with ID: " + showtimeId);
        }

        Booking booking = new Booking(user.get(), showtime.get(), totalPrice);
        booking.setStatus(Booking.BookingStatus.Confirmed);

        // Promotion Code logic
        if (promotionCode != null && !promotionCode.isBlank()) {
            Promotion promotion = promotionRepository.findByCodeIgnoreCase(promotionCode)
                    .orElseThrow(() -> new RuntimeException("Invalid promotion code"));

            // See if promotion is valid
            java.util.Date today = new java.util.Date();
            if (promotion.getValidFrom().after(today) || promotion.getValidTo().before(today)) {
                throw new RuntimeException("Promotion code is not valid today");
            }

            // Apply discount
            BigDecimal discount = totalPrice.multiply(promotion.getDiscountPercentage().divide(BigDecimal.valueOf(100)));
            booking.setTotalPrice(totalPrice.subtract(discount));

            // Link promotion
            booking.setPromotion(promotion);
        }

        // Save the booking first
        Booking savedBooking = bookingRepository.save(booking);

        // Set the booking reference for all tickets
        for (Ticket ticket : tickets) {
            ticket.setBooking(savedBooking);
        }
        savedBooking.setTickets(tickets);

        // SEND CONFIRMATION EMAIL
        try {
            // Convert tickets list into a formatted string with line breaks
            String orderDetails = tickets.stream()
                    .map(ticket -> ticket.getTicketType() + " seat: " + ticket.getSeatNumber() + " - $" + String.format("%.2f", ticket.getPrice()))
                    .collect(Collectors.joining("<br>"));

            emailService.sendBookingConfirmationEmail(
                    user.get().getEmail(),
                    user.get().getFirstName(),
                    savedBooking.getId().toString(),
                    orderDetails, // now a String with HTML breaks
                    savedBooking.getTotalPrice() // BigDecimal (includes discount if applied)
            );
        } catch (MessagingException e) {
            // Log the error but do NOT break the booking
            e.printStackTrace();
        }

        return bookingRepository.save(savedBooking);
    }

    // Get all bookings for a user
    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    // Get all bookings
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    // Get booking by ID
    public Optional<Booking> getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId);
    }

    // Cancel a booking
    public void cancelBooking(Long bookingId) {
        Optional<Booking> booking = bookingRepository.findById(bookingId);
        if (booking.isPresent()) {
            booking.get().setStatus(Booking.BookingStatus.Cancelled);
            bookingRepository.save(booking.get());
        } else {
            throw new RuntimeException("Booking not found with ID: " + bookingId);
        }
    }

    // Convert Booking entity to BookingResponse DTO
    private BookingResponse convertToBookingResponse(Booking booking) {
        BookingResponse response = new BookingResponse();
        response.setId(booking.getId());
        response.setTotalPrice(booking.getTotalPrice());
        response.setStatus(booking.getStatus().toString());
        response.setBookingDate(booking.getBookingDate());

        // Set user information
        if (booking.getUser() != null) {
            response.setUserId(booking.getUser().getId());
            response.setUserName(booking.getUser().getFirstName() + " " + booking.getUser().getLastName());
        }

        // Set showtime and movie information
        if (booking.getShowtime() != null) {
            response.setShowtimeId(booking.getShowtime().getId());
            response.setShowDate(booking.getShowtime().getShowDate().toString());
            response.setShowTime(booking.getShowtime().getShowTime().toString());

            if (booking.getShowtime().getMovie() != null) {
                response.setMovieTitle(booking.getShowtime().getMovie().getTitle());
            }
        }

        // Convert tickets
        if (booking.getTickets() != null) {
            List<BookingResponse.TicketInfo> ticketInfos = booking.getTickets().stream()
                    .map(ticket -> new BookingResponse.TicketInfo(
                            ticket.getSeatNumber(),
                            ticket.getTicketType().toString(),
                            ticket.getPrice()))
                    .collect(java.util.stream.Collectors.toList());
            response.setTickets(ticketInfos);
        }

        return response;
    }

    // Get bookings by user ID as DTO
    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingResponsesByUserId(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserIdWithDetails(userId);
        return bookings.stream()
                .map(this::convertToBookingResponse)
                .collect(java.util.stream.Collectors.toList());
    }
}