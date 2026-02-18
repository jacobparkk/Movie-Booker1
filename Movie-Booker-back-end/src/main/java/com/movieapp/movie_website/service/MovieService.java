package com.movieapp.movie_website.service;

import com.movieapp.movie_website.model.Movie;
import com.movieapp.movie_website.repository.MovieRepository;
import com.movieapp.movie_website.dto.MovieRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.HashSet;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.Optional;

import com.movieapp.movie_website.model.Showtime;
import com.movieapp.movie_website.model.Booking;
import com.movieapp.movie_website.model.User;
import com.movieapp.movie_website.repository.ShowtimeRepository;
import com.movieapp.movie_website.repository.BookingRepository;
import java.sql.Date;
import java.sql.Time;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.text.SimpleDateFormat;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final ShowtimeRepository showtimeRepository;
    private final BookingRepository bookingRepository;
    private final EmailService emailService;

    @Autowired
    public MovieService(MovieRepository movieRepository, ShowtimeRepository showtimeRepository,
                       BookingRepository bookingRepository, EmailService emailService) {
        this.movieRepository = movieRepository;
        this.showtimeRepository = showtimeRepository;
        this.bookingRepository = bookingRepository;
        this.emailService = emailService;
    }

    // @PostConstruct - Commented out to prevent automatic data reload on restart
    public void loadInitialData() {
        // Clear all data before reloading (safe for create-drop or initial load)
        movieRepository.deleteAll();
        showtimeRepository.deleteAll();

        // 1. CREATE MOVIE 1: THE MATRIX (NOW PLAYING)
        Movie matrix = new Movie(
                "The Matrix",
                "A computer hacker learns the truth about his reality.",
                136,
                "https://www.youtube.com/watch?v=vKQ13bBA1y&", // trailerLink
                "Sci-Fi", // category
                List.of("Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"), // movieCast
                "Lana Wachowski", // director
                "Joel Silver", // producer
                "R", // mpaaRating
                "A programmer is haunted by strange figures and decides to seek the truth about his world.", // synopsis
                List.of("Visually stunning masterpiece.", "Revolutionary action film."), // reviews
                // **Date is set to 30 days ago, making it NOW PLAYING**
                Date.valueOf(LocalDate.now().minus(30, ChronoUnit.DAYS)),
                "https://image.tmdb.org/t/p/w500/the_matrix_poster.jpg" // trailerPicture
        );
        movieRepository.save(matrix);

        // 2. ADD SHOWTIMES FOR MATRIX
        Showtime matrixShow1 = new Showtime(
                Date.valueOf("2025-11-01"),
                Time.valueOf("19:00:00"),
                3,
                150,
                matrix // Sets the ManyToOne link (Showtime -> Movie)
        );
        Showtime matrixShow2 = new Showtime(
                Date.valueOf("2025-11-01"),
                Time.valueOf("22:30:00"),
                3,
                50,
                matrix // Sets the ManyToOne link (Showtime -> Movie)
        );

        // CRITICAL FIX: Establish the BI-DIRECTIONAL link
        // This sets the OneToMany link (Movie -> Showtimes List)
        matrix.addShowtime(matrixShow1);
        matrix.addShowtime(matrixShow2);

        // Save the Matrix showtimes
        showtimeRepository.save(matrixShow1);
        showtimeRepository.save(matrixShow2);

        // 3. CREATE MOVIE 2: INTERSTELLAR (COMING SOON)
        Movie interstellar = new Movie(
                "Interstellar",
                "A team of explorers travel beyond our galaxy.",
                169,
                "https://www.youtube.com/watch?v=zSvdVZTXt7E", // trailerLink
                "Sci-Fi", // category
                List.of("Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"), // movieCast
                "Christopher Nolan", // director
                "Emma Thomas", // producer
                "PG-13", // mpaaRating
                "A devastating blight on Earth forces a group of explorers to use a newly discovered wormhole.", // synopsis
                List.of("A profound epic.", "Nolan's best work in years."), // reviews
                // **Date is set to 2 months in the future, making it COMING SOON**
                Date.valueOf(LocalDate.now().plus(2, ChronoUnit.MONTHS)),
                "https://image.tmdb.org/t/p/w500/interstellar_poster.jpg" // trailerPicture
        );
        movieRepository.save(interstellar);

        // 4. ADD SHOWTIMES FOR INTERSTELLAR
        Showtime interShow1 = new Showtime(
                Date.valueOf("2025-11-02"),
                Time.valueOf("18:45:00"),
                1,
                200,
                interstellar // Sets the ManyToOne link (Showtime -> Movie)
        );

        // CRITICAL FIX: Establish the BI-DIRECTIONAL link
        // This sets the OneToMany link (Movie -> Showtimes List)
        interstellar.addShowtime(interShow1);

        // Save the Showtime
        showtimeRepository.save(interShow1);

        System.out.println("--- Full Movie and Showtime Data Loaded ---");
    }

    // --- CRUD and Search Methods ---

    public List<Movie> getAllMovies() {
        List<Movie> allMovies = movieRepository.findAll();
        Date today = Date.valueOf(LocalDate.now());
        
        // Filter out past showtimes for each movie
        allMovies.forEach(movie -> {
            if (movie.getShowtimes() != null && !movie.getShowtimes().isEmpty()) {
                List<Showtime> futureShowtimes = movie.getShowtimes().stream()
                    .filter(showtime -> !showtime.getShowDate().before(today))
                    .collect(Collectors.toList());
                movie.setShowtimes(futureShowtimes);
            }
        });
        
        return allMovies;
    }

    // NEW: Method to save a new Movie object to the database
    public Movie saveMovie(Movie movie) {
        // The save() method is provided by JpaRepository
        return movieRepository.save(movie);
    }

    // THIS METHOD is called by the controller to perform the search.
    public List<Movie> searchMovies(String keyword) {
        // It passes the same keyword to search both the title and description fields
        List<Movie> foundMovies = movieRepository.findByTitleContainingIgnoreCase(keyword);
        Date today = Date.valueOf(LocalDate.now());
        
        // Filter out past showtimes for each movie
        foundMovies.forEach(movie -> {
            if (movie.getShowtimes() != null && !movie.getShowtimes().isEmpty()) {
                List<Showtime> futureShowtimes = movie.getShowtimes().stream()
                    .filter(showtime -> !showtime.getShowDate().before(today))
                    .collect(Collectors.toList());
                movie.setShowtimes(futureShowtimes);
            }
        });
        
        return foundMovies;
    }

    // READ BY ID
    public Optional<Movie> getMovieById(Long id) {
        Optional<Movie> movieOpt = movieRepository.findById(id);
        
        // Filter out past showtimes for this movie
        movieOpt.ifPresent(movie -> {
            if (movie.getShowtimes() != null && !movie.getShowtimes().isEmpty()) {
                Date today = Date.valueOf(LocalDate.now());
                List<Showtime> futureShowtimes = movie.getShowtimes().stream()
                    .filter(showtime -> !showtime.getShowDate().before(today))
                    .collect(Collectors.toList());
                movie.setShowtimes(futureShowtimes);
            }
        });
        
        return movieOpt;
    }

    // DELETE BY ID
    public void deleteMovie(Long id) {
        movieRepository.deleteById(id);
    }

    // GET DELETION INFO - Check what will be affected by deleting this movie
    public Map<String, Object> getMovieDeletionInfo(Long id) {
        Map<String, Object> info = new HashMap<>();
        
        Optional<Movie> movieOpt = movieRepository.findById(id);
        if (movieOpt.isEmpty()) {
            throw new RuntimeException("Movie not found with id: " + id);
        }
        
        Movie movie = movieOpt.get();
        info.put("movieTitle", movie.getTitle());
        
        // Get all showtimes for this movie
        List<Showtime> showtimes = showtimeRepository.findByMovie(movie);
        info.put("showtimeCount", showtimes.size());
        
        // Get all bookings for these showtimes
        Set<User> affectedUsers = new HashSet<>();
        int totalBookings = 0;
        double totalRefundAmount = 0.0;
        
        for (Showtime showtime : showtimes) {
            List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> b.getShowtime() != null && b.getShowtime().getId().equals(showtime.getId()))
                .collect(Collectors.toList());
            
            totalBookings += bookings.size();
            for (Booking booking : bookings) {
                affectedUsers.add(booking.getUser());
                totalRefundAmount += booking.getTotalPrice().doubleValue();
            }
        }
        
        info.put("bookingCount", totalBookings);
        info.put("affectedUserCount", affectedUsers.size());
        info.put("totalRefundAmount", totalRefundAmount);
        
        return info;
    }

    // DELETE MOVIE WITH CASCADE AND NOTIFICATIONS
    @Transactional
    public void deleteMovieWithNotifications(Long id) {
        Optional<Movie> movieOpt = movieRepository.findById(id);
        if (movieOpt.isEmpty()) {
            throw new RuntimeException("Movie not found with id: " + id);
        }
        
        Movie movie = movieOpt.get();
        String movieTitle = movie.getTitle();
        
        // Get all showtimes for this movie
        List<Showtime> showtimes = showtimeRepository.findByMovie(movie);
        
        // Collect all affected users and their booking details
        Map<User, List<Map<String, Object>>> userBookings = new HashMap<>();
        
        for (Showtime showtime : showtimes) {
            List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> b.getShowtime() != null && b.getShowtime().getId().equals(showtime.getId()))
                .collect(Collectors.toList());
            
            for (Booking booking : bookings) {
                User user = booking.getUser();
                
                Map<String, Object> bookingDetails = new HashMap<>();
                bookingDetails.put("bookingId", booking.getId());
                bookingDetails.put("showDate", showtime.getShowDate().toString());
                bookingDetails.put("showTime", showtime.getShowTime().toString());
                bookingDetails.put("refundAmount", booking.getTotalPrice().doubleValue());
                bookingDetails.put("seats", booking.getTickets().stream()
                    .map(t -> t.getSeatNumber())
                    .collect(Collectors.joining(", ")));
                
                userBookings.computeIfAbsent(user, k -> new ArrayList<>()).add(bookingDetails);
                
                // Delete the booking (tickets will be cascade deleted by DB constraint)
                bookingRepository.delete(booking);
            }
        }
        
        // Delete all showtimes for this movie
        showtimeRepository.deleteByMovie(movie);
        
        // Delete the movie (movie_cast and reviews will be cascade deleted by DB constraints)
        movieRepository.deleteById(id);
        
        // Send cancellation emails to all affected users
        for (Map.Entry<User, List<Map<String, Object>>> entry : userBookings.entrySet()) {
            User user = entry.getKey();
            List<Map<String, Object>> bookings = entry.getValue();
            
            double totalRefund = bookings.stream()
                .mapToDouble(b -> (Double) b.get("refundAmount"))
                .sum();
            
            try {
                emailService.sendMovieCancellationEmail(user, movieTitle, bookings, totalRefund);
            } catch (Exception e) {
                // Log error but don't fail the deletion
                System.err.println("Failed to send cancellation email to " + user.getEmail() + ": " + e.getMessage());
            }
        }
    }

    // UPDATE Method
    public Optional<Movie> updateMovie(Long id, Movie updatedMovie) {
        // Use findById to retrieve the existing movie
        return movieRepository.findById(id)
                .map(existingMovie -> {
                    // Set the ID from the path to ensure we are updating the correct object
                    updatedMovie.setId(id);
                    // Save the updated movie object (save() handles both insert and update)
                    return movieRepository.save(updatedMovie);
                });
    }

    // --- Showtime Management Methods ---

    // Find All Showtimes (excluding past showtimes)
    public List<Showtime> findAllShowtimes() {
        Date today = Date.valueOf(LocalDate.now());
        List<Showtime> allShowtimes = showtimeRepository.findAll();
        
        // Filter out showtimes that have already passed
        return allShowtimes.stream()
            .filter(showtime -> !showtime.getShowDate().before(today))
            .collect(Collectors.toList());
    }

    // Save Showtime
    public Showtime saveShowtime(Showtime showtime) {
        return showtimeRepository.save(showtime);
    }

    // --- Filtering Methods ---

    // Now Playing: movies with showtimes AND release date <= today
    public List<Movie> getNowPlayingMovies() {
        Date today = Date.valueOf(LocalDate.now());

        List<Movie> allMovies = movieRepository.findAll();
        return allMovies.stream()
                .filter(movie -> {
                    // Must have showtimes AND release date <= today
                    return !movie.getShowtimes().isEmpty() &&
                            !movie.getReleaseDate().after(today);
                })
                .collect(Collectors.toList());
    }

    // Coming Soon: movies with NO showtimes AND release date > today
    public List<Movie> getComingSoonMovies() {
        Date today = Date.valueOf(LocalDate.now());

        List<Movie> allMovies = movieRepository.findAll();
        return allMovies.stream()
                .filter(movie -> {
                    // Must have NO showtimes AND release date > today
                    return movie.getShowtimes().isEmpty() &&
                            movie.getReleaseDate().after(today);
                })
                .collect(Collectors.toList());
    }

    // Convert MovieRequest DTO to Movie entity
    public Movie convertFromRequest(MovieRequest request) {
        Movie movie = new Movie();
        movie.setTitle(request.getTitle());
        movie.setDescription(request.getDescription());
        movie.setDirector(request.getDirector());
        movie.setProducer(request.getProducer());

        // Convert category array to single string (take first element)
        if (request.getCategory() != null && request.getCategory().length > 0) {
            movie.setCategory(request.getCategory()[0]);
        }

        // Convert cast array to List<String>
        if (request.getCast() != null) {
            movie.setMovieCast(Arrays.asList(request.getCast()));
        }

        movie.setTrailerLink(request.getTrailerUrl());
        movie.setTrailerPicture(request.getImageUrl());
        movie.setSynopsis(request.getReviews());

        // Set release date from request or default to today
        if (request.getReleaseDate() != null && !request.getReleaseDate().trim().isEmpty()) {
            try {
                movie.setReleaseDate(Date.valueOf(LocalDate.parse(request.getReleaseDate())));
            } catch (Exception e) {
                System.err.println(
                        "Invalid release date format: " + request.getReleaseDate() + ". Using today as default.");
                movie.setReleaseDate(Date.valueOf(LocalDate.now()));
            }
        } else {
            movie.setReleaseDate(Date.valueOf(LocalDate.now())); // Default to today
        }

        // Set default values for required fields
        movie.setDurationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 120); // Use
                                                                                                             // request
                                                                                                             // duration
                                                                                                             // or
                                                                                                             // default
        movie.setMpaaRating("PG-13"); // Default rating
        movie.setReviews(List.of()); // Empty reviews list

        return movie;
    }

    // Convert ShowtimeRequest DTOs to Showtime entities
    public List<Showtime> convertShowtimesFromRequest(
            List<com.movieapp.movie_website.dto.ShowtimeRequest> showtimeRequests, Movie movie) {
        if (showtimeRequests == null || showtimeRequests.isEmpty()) {
            return List.of();
        }

        return showtimeRequests.stream()
                .filter(request -> request.getShowDate() != null && request.getShowTime() != null)
                .map(request -> {
                    Showtime showtime;
                    System.out.println("Processing showtime request - ID: " + request.getId());
                    if (request.getId() != null) {
                        // Update existing showtime
                        System.out.println("Updating existing showtime with ID: " + request.getId());
                        Optional<Showtime> existingShowtime = showtimeRepository.findById(request.getId());
                        if (existingShowtime.isPresent()) {
                            showtime = existingShowtime.get();
                            System.out.println("Found existing showtime with ID: " + showtime.getId());
                        } else {
                            System.out.println("WARNING: Could not find existing showtime with ID: " + request.getId()
                                    + " - creating new one");
                            showtime = new Showtime();
                        }
                    } else {
                        // Create new showtime
                        System.out.println("Creating new showtime (no ID provided)");
                        showtime = new Showtime();
                    }
                    showtime.setShowDate(Date.valueOf(request.getShowDate()));
                    // Handle time format - add seconds if not already present
                    String timeStr = request.getShowTime();
                    if (timeStr.split(":").length == 2) {
                        timeStr += ":00"; // Add seconds if not provided
                    }
                    showtime.setShowTime(Time.valueOf(timeStr));
                    showtime.setTheaterNumber(request.getTheaterNumber());
                    showtime.setAvailableSeats(request.getAvailableSeats());
                    showtime.setMovie(movie);
                    return showtime;
                }).toList();
    }

    // Update movie using MovieRequest DTO
    public Optional<Movie> updateMovie(Long id, MovieRequest movieRequest) {
        Movie movieData = convertFromRequest(movieRequest);
        return updateMovie(id, movieData);
    }

    // Save showtimes for a movie
    public void saveShowtimesForMovie(Movie movie,
            List<com.movieapp.movie_website.dto.ShowtimeRequest> showtimeRequests) {
        List<Showtime> showtimes = convertShowtimesFromRequest(showtimeRequests, movie);
        for (Showtime showtime : showtimes) {
            showtimeRepository.save(showtime);
        }
    }

    // Smart update showtimes for a movie (create/update/delete as needed)
    public void updateShowtimesForMovie(Movie movie,
            List<com.movieapp.movie_website.dto.ShowtimeRequest> showtimeRequests) {
        System.out.println("=== UPDATING SHOWTIMES FOR MOVIE: " + movie.getTitle() + " ===");
        System.out.println("Received showtime requests: " + showtimeRequests.size());
        for (com.movieapp.movie_website.dto.ShowtimeRequest req : showtimeRequests) {
            System.out.println(
                    "  - ID: " + req.getId() + ", Date: " + req.getShowDate() + ", Time: " + req.getShowTime());
        }

        // Get existing showtimes for this movie
        List<Showtime> existingShowtimes = showtimeRepository.findByMovie(movie);
        System.out.println("Existing showtimes in DB for movie " + movie.getId() + ": " + existingShowtimes.size());
        for (Showtime existing : existingShowtimes) {
            System.out.println("  - Existing ID: " + existing.getId() + ", Date: " + existing.getShowDate() + ", Time: "
                    + existing.getShowTime());
        }

        // Also check if any showtime with the requested ID exists anywhere in the
        // database
        List<Showtime> allShowtimes = showtimeRepository.findAll();
        System.out.println("Total showtimes in database: " + allShowtimes.size());
        for (com.movieapp.movie_website.dto.ShowtimeRequest req : showtimeRequests) {
            if (req.getId() != null) {
                for (Showtime st : allShowtimes) {
                    if (st.getId().equals(req.getId())) {
                        System.out.println("FOUND requested showtime " + req.getId() + " but it belongs to movie "
                                + st.getMovie().getId() + " (we need movie " + movie.getId() + ")");
                        break;
                    }
                }
            }
        }

        // Also check what findById returns for the requested ID
        for (com.movieapp.movie_website.dto.ShowtimeRequest req : showtimeRequests) {
            if (req.getId() != null) {
                Optional<Showtime> found = showtimeRepository.findById(req.getId());
                System.out.println(
                        "Direct findById(" + req.getId() + ") result: " + (found.isPresent() ? "FOUND" : "NOT FOUND"));
                if (found.isPresent()) {
                    System.out.println("  - Found showtime belongs to movie ID: " + found.get().getMovie().getId());
                }
            }
        }

        // Get IDs of showtimes in the request
        Set<Long> requestedIds = showtimeRequests.stream()
                .map(com.movieapp.movie_website.dto.ShowtimeRequest::getId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        // Delete showtimes that are no longer in the request
        for (Showtime existing : existingShowtimes) {
            if (!requestedIds.contains(existing.getId())) {
                showtimeRepository.delete(existing);
            }
        }

        // Create/update showtimes from the request
        List<Showtime> showtimes = convertShowtimesFromRequest(showtimeRequests, movie);
        for (Showtime showtime : showtimes) {
            showtimeRepository.save(showtime);
        }
    }

    // Delete all showtimes for a movie
    public void deleteShowtimesForMovie(Movie movie) {
        showtimeRepository.deleteByMovie(movie);
    }

    // Searches for movies using optional filters: title, category, and show date
    public List<Movie> searchAndFilterMovies(String title, String category, LocalDate showDate) {
        Date sqlDate = (showDate != null) ? Date.valueOf(showDate) : null;
        return movieRepository.searchByFilters(title, category, sqlDate);
    }

    // Retrieves all showtimes for a movie on the given date
    public List<Showtime> getShowtimesForMovieOnDate(Long movieId, LocalDate date) {
        Date sqlDate = Date.valueOf(date);
        List<Showtime> results = showtimeRepository.findByMovieAndShowDate(movieId, sqlDate);
        System.out.println("[MovieService] getShowtimesForMovieOnDate called - movieId=" + movieId + ", LocalDate=" + date + ", sqlDate=" + sqlDate + ", resultsCount=" + (results == null ? 0 : results.size()));
        if (results != null) {
            for (Showtime st : results) {
                System.out.println("  -> showtime id=" + st.getId() + ", showDate=" + st.getShowDate() + ", showTime=" + st.getShowTime());
            }
        }
        return results;
    }

    // Returns a list of all unique show dates for the given movie
    public List<LocalDate> getShowDatesForMovie(Long movieId) {
        List<Date> dates = showtimeRepository.findDistinctShowDatesByMovieId(movieId);
        return dates.stream()
                .map(Date::toLocalDate)
                .collect(Collectors.toList());
    }
}
