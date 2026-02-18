package com.movieapp.movie_website;

import com.movieapp.movie_website.model.Showtime;
import com.movieapp.movie_website.service.MovieService; // We'll put showtime logic here for now
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/showtimes")
@CrossOrigin(origins = "http://localhost:3000") // Allow React frontend
public class ShowtimeController {

    private final MovieService movieService; // We inject the service layer

    @Autowired
    public ShowtimeController(MovieService movieService) {
        this.movieService = movieService;
    }

    // GET: /api/v1/showtimes
    @GetMapping
    public ResponseEntity<List<Showtime>> getAllShowtimes() {
        // Delegate the logic to the service layer
        List<Showtime> showtimes = movieService.findAllShowtimes();
        return ResponseEntity.ok(showtimes);
    }

    // POST: /api/v1/showtimes
    // Expects a Showtime object in the body
    @PostMapping
    public ResponseEntity<Showtime> createNewShowtime(@RequestBody Showtime showtime) {
        // The service must handle saving and linking the showtime
        Showtime savedShowtime = movieService.saveShowtime(showtime);
        return new ResponseEntity<>(savedShowtime, HttpStatus.CREATED);
    }
}
