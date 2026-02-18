import React, { useState } from 'react';
import { AppAction, View, Movie } from '../../types';
import Modal from '../../components/Modal';

interface MovieDetailPageProps {
  movie: Movie;
  dispatch: React.Dispatch<AppAction>;
}

const MovieDetailPage: React.FC<MovieDetailPageProps> = ({ movie, dispatch }) => {
    const [trailerUrl, setTrailerUrl] = useState<string | null>(null);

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

    const formatDuration = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m}m`;
    };

    return (
        <div className="animate-fade-in-up">
            <button onClick={() => dispatch({type: 'NAVIGATE', payload: View.HOME})} className="mb-6 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition">&larr; Back to Movies</button>
            <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-full md:w-1/3">
                    <img src={movie.posterUrl} alt={movie.title} className="rounded-lg shadow-lg w-full" />
                </div>
                <div className="w-full md:w-2/3">
                    <h1 className="text-5xl font-extrabold">{movie.title}</h1>
                    <div className="flex items-center gap-4 my-4 text-gray-400">
                        <span className="border border-gray-600 px-2 py-1 rounded">{movie.rating}</span>
                        <span>{formatDuration(movie.durationMinutes)}</span>
                        <span>&bull;</span>
                        <span>{movie.category.join(', ')}</span>
                    </div>
                    <p className="text-lg text-gray-300 mb-6">{movie.synopsis}</p>
                    
                    <div className="space-y-3 mb-8">
                        <div><strong className="text-gray-200">Director:</strong> {movie.director}</div>
                        <div><strong className="text-gray-200">Producer:</strong> {movie.producer}</div>
                        <div><strong className="text-gray-200">Cast:</strong> {movie.cast.join(', ')}</div>
                    </div>

                    <div className="flex gap-4">
                        <button onClick={() => setTrailerUrl(convertToEmbedUrl(movie.trailerUrl))} className="bg-white/20 backdrop-blur-sm text-white font-bold py-3 px-6 rounded-lg hover:bg-white/30 transition duration-300">
                            Play Trailer
                        </button>
                        <button onClick={() => dispatch({ type: 'START_BOOKING', payload: { movieId: movie.id } })} className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-6 rounded-lg transition duration-300">
                            Book Now
                        </button>
                    </div>
                </div>
            </div>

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

export default MovieDetailPage;
