import React, { useEffect } from 'react';
import { useMovies } from '../hooks/useMovies';

// Example component showing how to use the movie API functions
const MovieManager: React.FC = () => {
  const {
    movies,
    nowPlayingMovies,
    comingSoonMovies,
    loading,
    error,
    fetchAllMovies,
    fetchNowPlayingMovies,
    fetchComingSoonMovies,
    createMovie,
    updateMovie,
    deleteMovie,
  } = useMovies();

  // Load movies when component mounts
  useEffect(() => {
    fetchAllMovies();
    fetchNowPlayingMovies();
    fetchComingSoonMovies();
  }, []);

  // Example function to create a new movie
  const handleCreateMovie = async () => {
    try {
      const newMovieData = {
        title: "New Movie Example",
        description: "This is a test movie created from the frontend",
        durationMinutes: 120,
        category: "Action",
        director: "Test Director",
        mpaaRating: "PG-13",
        releaseDate: "2025-12-01",
        trailerLink: "https://example.com/trailer"
      };
      
      await createMovie(newMovieData);
      alert('Movie created successfully!');
    } catch (error) {
      alert('Failed to create movie');
    }
  };

  // Example function to update a movie
  const handleUpdateMovie = async (movieId: string) => {
    try {
      const updatedData = {
        title: "Updated Movie Title",
        description: "This movie has been updated",
        durationMinutes: 150,
      };
      
      await updateMovie(movieId, updatedData);
      alert('Movie updated successfully!');
    } catch (error) {
      alert('Failed to update movie');
    }
  };

  // Example function to delete a movie
  const handleDeleteMovie = async (movieId: string) => {
    try {
      // First, get deletion info
      const response = await fetch(`http://localhost:8080/api/v1/movies/${movieId}/deletion-info`);
      if (!response.ok) throw new Error('Failed to get movie info');
      
      const info = await response.json();
      
      // Build confirmation message
      let confirmMessage = `⚠️ DELETE MOVIE: ${info.movieTitle}\n\n`;
      confirmMessage += `This will permanently delete:\n`;
      confirmMessage += `• ${info.showtimeCount} showtime(s)\n`;
      confirmMessage += `• ${info.bookingCount} booking(s)\n`;
      confirmMessage += `• Affecting ${info.affectedUserCount} user(s)\n`;
      
      if (info.totalRefundAmount > 0) {
        confirmMessage += `\n💰 Total refunds: $${info.totalRefundAmount.toFixed(2)}\n`;
        confirmMessage += `\n📧 Affected users will receive cancellation emails with refund details.\n`;
      }
      
      confirmMessage += `\n❌ This action CANNOT be undone!\n\nAre you absolutely sure you want to proceed?`;
      
      if (window.confirm(confirmMessage)) {
        // Delete with confirmation
        const deleteResponse = await fetch(`http://localhost:8080/api/v1/movies/${movieId}?confirm=true`, {
          method: 'DELETE'
        });
        
        if (!deleteResponse.ok) {
          const errorData = await deleteResponse.json();
          throw new Error(errorData.error || 'Failed to delete movie');
        }
        
        const result = await deleteResponse.json();
        alert('✅ ' + result.message);
        // Refresh the movies list
        window.location.reload();
      }
    } catch (error: any) {
      alert('❌ Error: ' + error.message);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Movie Manager</h1>
      
      {/* Create Movie Button */}
      <button onClick={handleCreateMovie} style={{ marginBottom: '20px', padding: '10px' }}>
        Create Test Movie
      </button>

      {/* All Movies Section */}
      <section>
        <h2>All Movies ({movies.length})</h2>
        <div style={{ display: 'grid', gap: '10px' }}>
          {movies.map((movie: any) => (
            <div key={movie.id} style={{ border: '1px solid #ccc', padding: '10px' }}>
              <h3>{movie.title}</h3>
              <p>{movie.description}</p>
              <p><strong>Director:</strong> {movie.director}</p>
              <p><strong>Duration:</strong> {movie.durationMinutes} minutes</p>
              <p><strong>Rating:</strong> {movie.mpaaRating}</p>
              <div style={{ marginTop: '10px' }}>
                <button 
                  onClick={() => handleUpdateMovie(movie.id)}
                  style={{ marginRight: '10px', padding: '5px 10px' }}
                >
                  Update
                </button>
                <button 
                  onClick={() => handleDeleteMovie(movie.id)}
                  style={{ padding: '5px 10px', backgroundColor: 'red', color: 'white' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Now Playing Movies */}
      <section style={{ marginTop: '30px' }}>
        <h2>Now Playing ({nowPlayingMovies.length})</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {nowPlayingMovies.map((movie: any) => (
            <div key={movie.id} style={{ border: '1px solid #green', padding: '10px', width: '200px' }}>
              <h4>{movie.title}</h4>
              <p>Released: {movie.releaseDate}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Coming Soon Movies */}
      <section style={{ marginTop: '30px' }}>
        <h2>Coming Soon ({comingSoonMovies.length})</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {comingSoonMovies.map((movie: any) => (
            <div key={movie.id} style={{ border: '1px solid #blue', padding: '10px', width: '200px' }}>
              <h4>{movie.title}</h4>
              <p>Release Date: {movie.releaseDate}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MovieManager;