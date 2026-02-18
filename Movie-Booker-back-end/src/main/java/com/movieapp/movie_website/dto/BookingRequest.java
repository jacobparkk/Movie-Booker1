package com.movieapp.movie_website.dto;

import com.movieapp.movie_website.model.Ticket;
import java.math.BigDecimal;
import java.util.List;

public class BookingRequest {
    private Long userId;
    private Long showtimeId;
    private BigDecimal totalPrice;
    private List<Ticket> tickets;
    private String promotionCode;

    // Default constructor
    public BookingRequest() {
    }

    // Constructor
    public BookingRequest(Long userId, Long showtimeId, BigDecimal totalPrice, List<Ticket> tickets) {
        this.userId = userId;
        this.showtimeId = showtimeId;
        this.totalPrice = totalPrice;
        this.tickets = tickets;
    }

    // Getters and Setters
    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getShowtimeId() {
        return showtimeId;
    }

    public void setShowtimeId(Long showtimeId) {
        this.showtimeId = showtimeId;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(BigDecimal totalPrice) {
        this.totalPrice = totalPrice;
    }

    public List<Ticket> getTickets() {
        return tickets;
    }

    public void setTickets(List<Ticket> tickets) {
        this.tickets = tickets;
    }

    public String getPromotionCode() { return promotionCode; }

    public void setPromotionCode(String promotionCode) { this.promotionCode = promotionCode; }
}