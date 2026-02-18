package com.movieapp.movie_website.repository;

import com.movieapp.movie_website.model.Movie;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.sql.Date;

// This interface automatically provides methods like findAll(), findById(), save(), etc.
public interface MovieRepository extends JpaRepository<Movie, Long> {
    // <Entity Class, Primary Key Type>

    // CUSTOM QUERY: Searches the 'title' field for the keyword, ignoring case.
    List<Movie> findByTitleContainingIgnoreCase(String titleKeyword);

    // Finds movies released on or before a date (Now Playing) - DEPRECATED
    List<Movie> findByReleaseDateLessThanEqual(Date date);

    // Finds movies released after a date (Coming Soon) - DEPRECATED
    List<Movie> findByReleaseDateGreaterThan(Date date);

    // Finds movies with showtimes on or before a date (Now Playing)
    @Query("SELECT DISTINCT m FROM Movie m JOIN m.showtimes s WHERE s.showDate <= :date")
    List<Movie> findMoviesWithShowtimesOnOrBefore(@Param("date") Date date);

    // Finds movies with showtimes only after a date (Coming Soon)
    @Query("SELECT DISTINCT m FROM Movie m JOIN m.showtimes s WHERE s.showDate > :date")
    List<Movie> findMoviesWithShowtimesAfter(@Param("date") Date date);

    @Query("""
           SELECT DISTINCT m FROM Movie m
           LEFT JOIN m.showtimes s
           WHERE (:title IS NULL OR LOWER(m.title) LIKE LOWER(CONCAT('%', :title, '%')))
             AND (:category IS NULL OR LOWER(m.category) = LOWER(:category))
             AND (:showDate IS NULL OR s.showDate = :showDate)
           """)
    List<Movie> searchByFilters(
            @Param("title") String title,
            @Param("category") String category,
            @Param("showDate") Date showDate
    );
}
