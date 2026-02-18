

import React, { useState, useMemo } from 'react';
import { Movie, AppAction, View } from '../types';
import Modal from './common/Modal';

interface HomePageProps {
  movies: Movie[];
  searchTerm: string;
  dispatch: React.Dispatch<AppAction>;
}

const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
};

const MovieCard: React.FC<{ movie: Movie; onBook: () => void; onPlayTrailer: () => void; onViewDetails: () => void; isComingSoon: boolean }> = ({ movie, onBook, onPlayTrailer, onViewDetails, isComingSoon }) => (
  <div onClick={onViewDetails} className="bg-gray-900 rounded-lg overflow-hidden shadow-lg transform hover:-translate-y-2 transition-transform duration-300 group cursor-pointer">
    <div className="relative">
      <img src={movie.posterUrl} alt={movie.title} className="w-full h-96 object-cover" />
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center p-4 space-y-4">
        <button onClick={(e) => { e.stopPropagation(); onPlayTrailer(); }} className="bg-white/20 backdrop-blur-sm text-white font-bold py-2 px-4 rounded-lg hover:bg-white/30 transition duration-300">
          Play Trailer
        </button>
        {!isComingSoon && (
          <button onClick={(e) => { e.stopPropagation(); onBook(); }} className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
            Book Now
          </button>
        )}
      </div>
    </div>
    <div className="p-4">
      <h3 className="font-bold text-lg truncate">{movie.title}</h3>
      <p className="text-sm text-gray-500">{movie.category.join(', ')}</p>
      <div className="flex justify-between items-center text-xs text-gray-400 mt-2">
        <span className="border border-gray-600 px-2 py-1 rounded">{movie.rating}</span>
        <span>{formatDuration(movie.durationMinutes)}</span>
      </div>
    </div>
  </div>
);

const HomePage: React.FC<HomePageProps> = ({ movies, searchTerm, dispatch }) => {
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

  const { nowPlaying, comingSoon, featuredMovie } = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const playing = movies.filter(m => m.releaseDate <= today && m.showtimes.length > 0);
    const soon = movies.filter(m => m.releaseDate > today || m.showtimes.length === 0);
    const featured = movies.find(m => m.id === 'm4'); // Hardcoded Toy Story ID
    return { nowPlaying: playing, comingSoon: soon, featuredMovie: featured };
  }, [movies]);
  
  const filteredMovies = useMemo(() => movies.filter(movie =>
    movie.title.toLowerCase().includes(searchTerm.toLowerCase())
  ), [movies, searchTerm]);

  const handleBookNow = (movieId: string) => {
    dispatch({ type: 'START_BOOKING', payload: { movieId } });
  };
  
  const handleViewDetails = (movieId: string) => {
    dispatch({ type: 'VIEW_MOVIE_DETAILS', payload: { movieId } });
  }

  const handlePlayTrailer = (url: string) => {
    setTrailerUrl(url);
  };

  const renderMovieList = (movieList: Movie[], title: string, isComingSoonList: boolean) => (
    <section className="mb-12">
      <h2 className="text-3xl font-bold mb-6 border-l-4 border-red-600 pl-4">{title}</h2>
      {movieList.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {movieList.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onBook={() => handleBookNow(movie.id)}
                onPlayTrailer={() => handlePlayTrailer(movie.trailerUrl)}
                onViewDetails={() => handleViewDetails(movie.id)}
                isComingSoon={isComingSoonList}
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-400">No movies found matching your criteria.</p>
        )
      }
    </section>
  );

  return (
    <div>
      <div className="text-center my-8">
        <h1 className="text-5xl font-extrabold mb-4">Welcome to CineBook Pro</h1>
        <p className="text-lg text-gray-300">Your ultimate movie booking experience.</p>
      </div>

      {featuredMovie && !searchTerm && (
        <section className="mb-12 rounded-lg overflow-hidden relative h-96 flex items-center justify-center text-white shadow-xl shadow-black/30">
            <div 
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url('https://picsum.photos/seed/toystory-bg/1200/400')` }}
            ></div>
            <div className="absolute inset-0 bg-black/60"></div>
            <div className="relative z-10 text-center p-8 max-w-2xl">
                <h2 className="text-sm font-bold uppercase tracking-widest text-red-500">Featured Movie</h2>
                <h3 className="text-5xl font-extrabold my-2">{featuredMovie.title}</h3>
                <p className="text-gray-300 mb-6 hidden md:block">{featuredMovie.synopsis}</p>
                <div className="flex justify-center gap-4">
                    <button onClick={() => handlePlayTrailer(featuredMovie.trailerUrl)} className="bg-white/20 backdrop-blur-sm text-white font-bold py-3 px-6 rounded-lg hover:bg-white/30 transition duration-300">
                        Play Trailer
                    </button>
                    <button onClick={() => handleBookNow(featuredMovie.id)} className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-6 rounded-lg transition duration-300">
                        Book Now
                    </button>
                </div>
            </div>
        </section>
      )}

      {searchTerm ? 
        renderMovieList(filteredMovies, `Search Results for "${searchTerm}"`, false)
        :
        <>
          {renderMovieList(nowPlaying, "Now Playing", false)}
          {renderMovieList(comingSoon, "Coming Soon", true)}
        </>
      }

      {trailerUrl && (
        <Modal onClose={() => setTrailerUrl(null)}>
          <div className="aspect-video">
            <iframe
              width="100%"
              height="100%"
              src={trailerUrl}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default HomePage;