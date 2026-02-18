import React, { useState, useMemo, useEffect } from 'react';
import { Movie, AppAction, View } from '../../types';
import { movieApi } from '../../services/api';
import Modal from '../../components/Modal';
import MovieCard from '../../components/MovieCard';

interface HomePageProps {
  movies: Movie[];
  searchTerm: string;
  loading?: boolean;
  error?: string | null;
  dispatch: React.Dispatch<AppAction>;
}

const HomePage: React.FC<HomePageProps> = ({ movies, searchTerm, loading, error, dispatch }) => {
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [serverResults, setServerResults] = useState<Movie[] | null>(null);
  const [filtering, setFiltering] = useState(false);

  const DEFAULT_GENRES = [
    'Action','Adventure','Animation','Comedy','Crime','Documentary','Drama','Family','Fantasy',
    'History','Horror','Music','Mystery','Romance','Science Fiction','Thriller','War','Western'
  ];
  const DEFAULT_GENRES_SET = new Set(DEFAULT_GENRES);

  const { nowPlaying, comingSoon, featuredMovie } = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    
    // Now Playing: movies with showtimes AND release date <= today
    const playing = movies.filter(m => m.releaseDate <= today && m.showtimes.length > 0);
    
    // Coming Soon: movies with NO showtimes AND release date > today
    const soon = movies.filter(m => m.releaseDate > today && m.showtimes.length === 0);
    
    // Shuffle and get random movies for display
    const shuffleArray = (array: Movie[]) => {
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    };
    
    // Get random movies for display (max 8 each)
    const randomNowPlaying = shuffleArray(playing).slice(0, 8);
    const randomComingSoon = shuffleArray(soon).slice(0, 8);
    
    // Featured movie is the first from now playing, or first available movie
    const featured = randomNowPlaying[0] || movies[0];
    
    return { 
      nowPlaying: randomNowPlaying, 
      comingSoon: randomComingSoon, 
      featuredMovie: featured 
    };
  }, [movies]);
  
  const filteredMovies = useMemo(() => movies.filter(movie =>
    movie.title.toLowerCase().includes(searchTerm.toLowerCase())
  ), [movies, searchTerm]);

  const categories = useMemo(() => {
    const s = new Set<string>(DEFAULT_GENRES);
    movies.forEach(m => {
      const catAny = (m as any).category;
      if (Array.isArray(catAny)) {
        catAny.forEach((c: string) => { if (c) s.add(c); });
      } else if (typeof catAny === 'string' && catAny) {
        s.add(catAny);
      }
    });
    // Ensure "Other" is an option
    s.add('Other');
    return Array.from(s).sort();
  }, [movies]);

  // Call backend search/filter when searchTerm, category, or selectedDate change
  useEffect(() => {
    const shouldFilter = Boolean(searchTerm) || Boolean(category) || Boolean(selectedDate);
    if (!shouldFilter) {
      setServerResults(null);
      return;
    }

    let isMounted = true;
    setFiltering(true);
    // If the user selected "Other", do client-side filtering: return movies whose
    // categories are not in the default genre list (or have no category)
    if (category === 'Other') {
      try {
        const normalizedDate = selectedDate || undefined;
        const results = movies.filter(m => {
          // Title match
          if (searchTerm && !m.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;

          // Category = Other: movie is Other if it has no category or has any category not in DEFAULT_GENRES
          const catAny = (m as any).category;
          let cats: string[] = [];
          if (Array.isArray(catAny)) cats = catAny;
          else if (typeof catAny === 'string' && catAny) cats = [catAny];

          const isOther = cats.length === 0 || cats.some(c => !DEFAULT_GENRES_SET.has(c));
          if (!isOther) return false;

          // If a show date filter is present, ensure movie has at least one showtime on that date
          if (normalizedDate) {
            const hasDate = (m.showtimes || []).some((s: any) => {
              const raw = s.showDate ?? s.show_date ?? s.showdate ?? s.date;
              try {
                if (typeof raw === 'number') return new Date(raw).toISOString().split('T')[0] === normalizedDate;
                if (/^[0-9]+$/.test(String(raw))) return new Date(Number(raw)).toISOString().split('T')[0] === normalizedDate;
                const p = new Date(String(raw));
                if (!isNaN(p.getTime())) return p.toISOString().split('T')[0] === normalizedDate;
              } catch (e) { /* ignore */ }
              return String(raw) === normalizedDate;
            });
            if (!hasDate) return false;
          }

          return true;
        }).map(m => m as Movie);

        if (isMounted) setServerResults(results);
      } catch (err) {
        console.error('Failed to filter "Other" category locally', err);
        if (isMounted) setServerResults([]);
      } finally {
        if (isMounted) setFiltering(false);
      }
      return;
    }

    movieApi.searchAndFilterMovies(searchTerm || undefined, category || undefined, selectedDate || undefined)
      .then((res: any[]) => {
        if (!isMounted) return;
        // Normalize server results to frontend Movie shape (minimal normalization)
        const normalized: Movie[] = (res || []).map((m: any) => ({
          id: m.id?.toString?.() ?? String(m.id || ''),
          title: m.title || m.name || 'Untitled',
          category: Array.isArray(m.category) ? m.category : (m.category ? [m.category] : []),
          synopsis: m.synopsis || m.description || '',
          trailerUrl: m.trailerLink || m.trailer_url || m.trailerUrl || '',
          posterUrl: m.trailerPicture || m.posterUrl || m.poster_url || `https://picsum.photos/seed/${m.id}/400/600`,
          durationMinutes: m.durationMinutes || m.duration || 120,
          rating: m.mpaaRating || m.rating || undefined,
          releaseDate: m.releaseDate || (m.release_date ? String(m.release_date) : new Date().toISOString().split('T')[0]),
          showtimes: (m.showtimes || []).map((s: any) => ({
            id: s.id?.toString?.() ?? String(s.id || ''),
            showDate: s.showDate || s.show_date,
            showTime: s.showTime || s.show_time,
            theaterNumber: s.theaterNumber || s.theater_number || 1,
            availableSeats: s.availableSeats || s.available_seats || 0,
          })),
          // keep other fields empty/defaults
        } as Movie));

        setServerResults(normalized);
      })
      .catch(err => {
        console.error('Failed to search/filter movies', err);
        if (isMounted) setServerResults([]);
      })
      .finally(() => { if (isMounted) setFiltering(false); });

    return () => { isMounted = false; };
  }, [searchTerm, category, selectedDate]);

  const handleBookNow = (movieId: string) => {
    dispatch({ type: 'START_BOOKING', payload: { movieId } });
  };
  
  const handleViewDetails = (movieId: string) => {
    dispatch({ type: 'VIEW_MOVIE_DETAILS', payload: { movieId } });
  }

  const convertToEmbedUrl = (url: string): string => {
    // Convert YouTube watch URL to embed URL
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    }
    // Return original URL if it's already an embed URL or not a YouTube URL
    return url;
  };

  const handlePlayTrailer = (url: string) => {
    const embedUrl = convertToEmbedUrl(url);
    setTrailerUrl(embedUrl);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-xl">Loading movies...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center text-red-500">
          <h2 className="text-2xl font-bold mb-4">Error Loading Movies</h2>
          <p className="text-lg">{error}</p>
          <p className="text-sm mt-2 text-gray-400">Please make sure your backend server is running on http://localhost:8080</p>
        </div>
      </div>
    );
  }

  const renderMovieList = (movieList: Movie[], title: string, isComingSoonList: boolean) => (
    <section className="mb-12">
      <h2 className="text-3xl font-bold mb-6 border-l-4 border-red-600 pl-4">
        {title} {movieList.length > 0 && <span className="text-sm text-gray-400">({movieList.length} movies)</span>}
      </h2>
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
      <div className="animate-fade-in">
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

        {/* Filter bar: show below featured movie and above movie lists */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <label htmlFor="category-select" className="text-sm text-gray-400">Search by Category</label>
            <select id="category-select" value={category} onChange={e => setCategory(e.target.value)} className="bg-gray-800 p-2 rounded text-sm">
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="showtime-date" className="text-sm text-gray-400">Search by Showtime Date</label>
            <input id="showtime-date" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="bg-gray-800 p-2 rounded text-sm" />
          </div>
          { (category || selectedDate) && (
            <button onClick={() => { setCategory(''); setSelectedDate(''); }} className="text-sm text-gray-300 hover:text-white">Clear Filters</button>
          )}
        </div>
  
        {filtering ? (
          <div className="text-center text-gray-400">Searching...</div>
        ) : serverResults !== null ? (
          renderMovieList(serverResults, `Search Results`, false)
        ) : (
          <>
            {renderMovieList(nowPlaying, "Now Playing", false)}
            {renderMovieList(comingSoon, "Coming Soon", true)}
          </>
        )}
  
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
    );};

export default HomePage;
