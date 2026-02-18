package com.movieapp.movie_website.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import com.movieapp.movie_website.model.Showtime;
import java.util.ArrayList;
import java.util.List;
import java.sql.Date;
import java.sql.Timestamp;
import org.hibernate.annotations.CreationTimestamp;

@Entity // 1. Maps this class to a database table named 'movie'
@Table(name = "movies")
public class Movie {

    @Id // 2. Designates this field as the Primary Key
    @GeneratedValue(strategy = GenerationType.IDENTITY) // 3. Auto-increments the ID
    @Column(name = "movie_id")
    private Long id;

    @NotBlank(message = "Title is required")
    @Column(name = "title")
    private String title;

    @NotBlank(message = "Description is required")
    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "trailer_url")
    private String trailerLink;

    @Column(name = "category")
    private String category;

    @CollectionTable(name = "movie_cast", // The separate table name
            joinColumns = @JoinColumn(name = "movie_id") // The foreign key column in the new table
    )
    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> movieCast;

    @Column(name = "director")
    private String director;

    @Column(name = "producer")
    private String producer;

    @Column(name = "rating")
    private String mpaaRating;

    @Column(name = "synopsis", length = 2000)
    private String synopsis;

    @CollectionTable(name = "reviews", // The separate table name
            joinColumns = @JoinColumn(name = "movie_id") // The foreign key column in the new table
    )
    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> reviews;

    @Column(name = "trailer_picture")
    private String trailerPicture;

    @OneToMany(mappedBy = "movie", cascade = { CascadeType.PERSIST }, fetch = FetchType.EAGER)
    private List<Showtime> showtimes = new ArrayList<>();

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "release_date")
    private Date releaseDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Timestamp createdAt;

    public Movie() {
    }

    // Constructor for convenience (you can keep your old one too)
    public Movie(String title,
            String description,
            Integer durationMinutes,
            String trailerLink,
            String category,
            List<String> movieCast,
            String director,
            String producer,
            String mpaaRating,
            String synopsis,
            List<String> reviews,
            Date releaseDate,
            String trailerPicture) {
        this.title = title;
        this.description = description;
        this.durationMinutes = durationMinutes;
        this.trailerLink = trailerLink;
        this.category = category;
        this.movieCast = movieCast;
        this.director = director;
        this.producer = producer;
        this.mpaaRating = mpaaRating;
        this.synopsis = synopsis;
        this.reviews = reviews;
        this.releaseDate = releaseDate;
        this.trailerPicture = trailerPicture;
    }

    // Getters and Setters (REQUIRED for JPA to read/write fields)
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getTrailerLink() {
        return trailerLink;
    }

    public void setTrailerLink(String trailerLink) {
        this.trailerLink = trailerLink;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public List<String> getMovieCast() {
        return movieCast;
    }

    public void setMovieCast(List<String> movieCast) {
        this.movieCast = movieCast;
    }

    public String getDirector() {
        return director;
    }

    public void setDirector(String director) {
        this.director = director;
    }

    public String getProducer() {
        return producer;
    }

    public void setProducer(String producer) {
        this.producer = producer;
    }

    public String getMpaaRating() {
        return mpaaRating;
    }

    public void setMpaaRating(String mpaaRating) {
        this.mpaaRating = mpaaRating;
    }

    public String getSynopsis() {
        return synopsis;
    }

    public void setSynopsis(String synopsis) {
        this.synopsis = synopsis;
    }

    public List<String> getReviews() {
        return reviews;
    }

    public void setReviews(List<String> reviews) {
        this.reviews = reviews;
    }

    public String getTrailerPicture() {
        return trailerPicture;
    }

    public void setTrailerPicture(String trailerPicture) {
        this.trailerPicture = trailerPicture;
    }

    public List<Showtime> getShowtimes() {
        return showtimes;
    }

    public void setShowtimes(List<Showtime> showtimes) {
        this.showtimes = showtimes;
    }

    // Helper method to add a showtime
    public void addShowtime(Showtime showtime) {
        showtimes.add(showtime);
        showtime.setMovie(this); // Set the foreign key back to this movie
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public Date getReleaseDate() {
        return releaseDate;
    }

    public void setReleaseDate(Date releaseDate) {
        this.releaseDate = releaseDate;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }
}
