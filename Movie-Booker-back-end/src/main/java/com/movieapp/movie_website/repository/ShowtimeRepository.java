package com.movieapp.movie_website.repository;

import com.movieapp.movie_website.model.Showtime;
import com.movieapp.movie_website.model.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

import java.sql.Date;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {
    // Spring Data JPA automatically provides ALL standard CRUD methods here:
    // save(), findById(), findAll(), deleteById(), etc.
    // No code implementation is needed inside this interface!

    // Find all showtimes for a specific movie
    List<Showtime> findByMovie(Movie movie);

    // Delete all showtimes for a specific movie
    void deleteByMovie(Movie movie);

    @Query("SELECT DISTINCT s.showDate FROM Showtime s WHERE s.movie.id = :movieId ORDER BY s.showDate")
    List<Date> findDistinctShowDatesByMovieId(@Param("movieId") Long movieId);

    @Query("SELECT s FROM Showtime s WHERE s.movie.id = :movieId AND s.showDate = :showDate")
    List<Showtime> findByMovieAndShowDate(@Param("movieId") Long movieId, @Param("showDate") Date showDate);
}