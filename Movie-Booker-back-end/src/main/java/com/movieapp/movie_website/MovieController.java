package com.movieapp.movie_website;

import com.movieapp.movie_website.model.Movie;
import com.movieapp.movie_website.service.MovieService;
import com.movieapp.movie_website.dto.MovieRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import com.movieapp.movie_website.model.Showtime;
import org.springframework.format.annotation.DateTimeFormat;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/movies")
@CrossOrigin(origins = "http://localhost:3000") // Allow React frontend
public class MovieController {

    @Autowired
    private MovieService movieService;

    @GetMapping
    public List<Movie> getAllMovies() {
        return movieService.getAllMovies();
    }

    // ENDPOINT: Now Playing
    // GET: /api/v1/movies/now-playing
    @GetMapping("/now-playing")
    public List<Movie> getNowPlaying() {
        return movieService.getNowPlayingMovies();
    }

    // ENDPOINT: Coming Soon
    // GET: /api/v1/movies/coming-soon
    @GetMapping("/coming-soon")
    public List<Movie> getComingSoon() {
        return movieService.getComingSoonMovies();
    }

    // Endpoint to handle POST requests for creating a new movie
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Movie createMovie(@RequestBody MovieRequest movieRequest) {
        // Convert DTO to entity and save
        Movie movie = movieService.convertFromRequest(movieRequest);
        Movie savedMovie = movieService.saveMovie(movie);

        // Save showtimes if provided
        if (movieRequest.getShowtimes() != null && !movieRequest.getShowtimes().isEmpty()) {
            movieService.saveShowtimesForMovie(savedMovie, movieRequest.getShowtimes());
        }

        return savedMovie;
    }

    @GetMapping(params = "keyword")
    public List<Movie> searchMovies(@RequestParam String keyword) {
        return movieService.searchMovies(keyword);
    }

    // GET: /api/v1/movies/{id} (for fetching a single movie detail)
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id) {
        Optional<Movie> movie = movieService.getMovieById(id);
        return movie.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Endpoint to handle PUT requests for updating an existing movie
    @PutMapping("/{id}")
    public ResponseEntity<Movie> updateMovie(@PathVariable Long id, @RequestBody MovieRequest movieRequest) {
        Optional<Movie> updatedMovie = movieService.updateMovie(id, movieRequest);

        if (updatedMovie.isPresent()) {
            // Update showtimes if provided
            if (movieRequest.getShowtimes() != null) {
                movieService.updateShowtimesForMovie(updatedMovie.get(), movieRequest.getShowtimes());
            }
            return ResponseEntity.ok(updatedMovie.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // GET: /api/v1/movies/{id}/deletion-info (check if movie has dependencies before deletion)
    @GetMapping("/{id}/deletion-info")
    public ResponseEntity<?> getMovieDeletionInfo(@PathVariable Long id) {
        try {
            Map<String, Object> info = movieService.getMovieDeletionInfo(id);
            return ResponseEntity.ok(info);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to get movie info: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // DELETE: /api/v1/movies/{id} (for deleting a movie record with cascade deletion and notifications)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMovie(@PathVariable Long id, @RequestParam(defaultValue = "false") boolean confirm) {
        try {
            if (!confirm) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Confirmation required");
                error.put("message", "Please confirm deletion by setting confirm=true");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }
            
            movieService.deleteMovieWithNotifications(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Movie and all associated data deleted successfully. Affected users have been notified.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete movie: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    // GET: /api/v1/movies/search (search movies by title, category, and/or show
    // date)
    @GetMapping("/search")
    public List<Movie> searchAndFilter(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
        return movieService.searchAndFilterMovies(title, category, showDate);
    }

    // GET: /api/v1/movies/{movieId}/showtimes?date=YYYY-MM-DD (get showtimes for a
    // movie on a specific date)
    @GetMapping("/{id}/showtimes")
    public List<Showtime> getShowtimesByDate(
            @PathVariable Long id,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return movieService.getShowtimesForMovieOnDate(id, date);
    }

    // GET: /api/v1/movies/{movieId}/show-dates (retrieve all distinct show dates
    // for a movie)
    @GetMapping("/{id}/showdates")
    public List<LocalDate> getShowDates(
            @PathVariable Long id) {
        return movieService.getShowDatesForMovie(id);
    }

}