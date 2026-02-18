package com.movieapp.movie_website.dto;

public class ShowtimeRequest {
    private Long id; // Showtime ID for updates, null for new showtimes
    private String showDate; // Date in string format "YYYY-MM-DD"
    private String showTime; // Time in string format "HH:MM"
    private Integer theaterNumber; // Theater/auditorium number (location)
    private Integer availableSeats;

    // Default constructor
    public ShowtimeRequest() {
    }

    // Constructor with all fields
    public ShowtimeRequest(String showDate, String showTime, Integer theaterNumber, Integer availableSeats) {
        this.showDate = showDate;
        this.showTime = showTime;
        this.theaterNumber = theaterNumber;
        this.availableSeats = availableSeats;
    }

    // Getters and setters
    public String getShowDate() {
        return showDate;
    }

    public void setShowDate(String showDate) {
        this.showDate = showDate;
    }

    public String getShowTime() {
        return showTime;
    }

    public void setShowTime(String showTime) {
        this.showTime = showTime;
    }

    public Integer getTheaterNumber() {
        return theaterNumber;
    }

    public void setTheaterNumber(Integer theaterNumber) {
        this.theaterNumber = theaterNumber;
    }

    public Integer getAvailableSeats() {
        return availableSeats;
    }

    public void setAvailableSeats(Integer availableSeats) {
        this.availableSeats = availableSeats;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }
}