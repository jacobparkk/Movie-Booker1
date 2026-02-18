package com.movieapp.movie_website.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.sql.Date;
import java.sql.Time;
import java.sql.Timestamp;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "showtimes") // Maps to the showtimes table
public class Showtime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "showtime_id")
    private Long id;

    @Column(name = "show_date", nullable = false)
    private Date showDate;

    @Column(name = "show_time", nullable = false)
    private Time showTime; // Use java.sql.Time for the 'time' type

    @Column(name = "theater_number", nullable = false)
    private Integer theaterNumber;

    @Column(name = "available_seats", nullable = false)
    private Integer availableSeats;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Timestamp createdAt;

    // --- RELATIONSHIP MAPPING ---
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "movie_id", nullable = false) // This maps to the FOREIGN KEY movie_id column
    private Movie movie;

    // --- CONSTRUCTORS, GETTERS, SETTERS ---

    public Showtime() {
    }

    public Showtime(Date showDate, Time showTime, Integer theaterNumber, Integer availableSeats, Movie movie) {
        this.showDate = showDate;
        this.showTime = showTime;
        this.theaterNumber = theaterNumber;
        this.availableSeats = availableSeats;
        this.movie = movie;
    }

    // ID
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    // Show Date
    public Date getShowDate() { return showDate; }
    public void setShowDate(Date showDate) { this.showDate = showDate; }

    // Show Time
    public Time getShowTime() { return showTime; }
    public void setShowTime(Time showTime) { this.showTime = showTime; }

    // Theater Number
    public Integer getTheaterNumber() { return theaterNumber; }
    public void setTheaterNumber(Integer theaterNumber) { this.theaterNumber = theaterNumber; }

    // Available Seats
    public Integer getAvailableSeats() { return availableSeats; }
    public void setAvailableSeats(Integer availableSeats) { this.availableSeats = availableSeats; }

    // Created At (Read-only)
    public Timestamp getCreatedAt() { return createdAt; }

    // Movie (The relationship object)
    public Movie getMovie() { return movie; }
    public void setMovie(Movie movie) { this.movie = movie; }
}