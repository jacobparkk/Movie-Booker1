import { useState, useEffect } from 'react';
import { movieApi, showtimeApi, handleApiError } from '../services/api';

// Custom hook for managing movies
export const useMovies = () => {
  const [movies, setMovies] = useState([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);
  const [comingSoonMovies, setComingSoonMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all movies
  const fetchAllMovies = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await movieApi.getAllMovies();
      setMovies(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  // Fetch now playing movies
  const fetchNowPlayingMovies = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await movieApi.getNowPlayingMovies();
      setNowPlayingMovies(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  // Fetch coming soon movies
  const fetchComingSoonMovies = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await movieApi.getComingSoonMovies();
      setComingSoonMovies(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  // Search movies
  const searchMovies = async (keyword: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await movieApi.searchMovies(keyword);
      setMovies(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  // Create movie
  const createMovie = async (movieData: any) => {
    setLoading(true);
    setError(null);
    try {
      const newMovie = await movieApi.createMovie(movieData);
      setMovies(prev => [...prev, newMovie]);
      return newMovie;
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update movie
  const updateMovie = async (id: string, movieData: any) => {
    setLoading(true);
    setError(null);
    try {
      const updatedMovie = await movieApi.updateMovie(id, movieData);
      setMovies(prev => prev.map(movie => movie.id === id ? updatedMovie : movie));
      return updatedMovie;
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete movie
  const deleteMovie = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await movieApi.deleteMovie(id);
      setMovies(prev => prev.filter(movie => movie.id !== id));
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    movies,
    nowPlayingMovies,
    comingSoonMovies,
    loading,
    error,
    fetchAllMovies,
    fetchNowPlayingMovies,
    fetchComingSoonMovies,
    searchMovies,
    createMovie,
    updateMovie,
    deleteMovie,
  };
};

// Custom hook for managing showtimes
export const useShowtimes = () => {
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all showtimes
  const fetchAllShowtimes = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await showtimeApi.getAllShowtimes();
      setShowtimes(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return {
    showtimes,
    loading,
    error,
    fetchAllShowtimes,
  };
};