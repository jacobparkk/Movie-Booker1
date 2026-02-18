import React, { useState } from 'react';
import { AppAction, View, Movie, MPAA_RATING, Showtime } from '../../types';
import { movieApi } from '../../services/api';

interface ManageMoviesPageProps {
    movies: Movie[];
    dispatch: React.Dispatch<AppAction>;
}

const ManageMoviesPage: React.FC<ManageMoviesPageProps> = ({ movies, dispatch }) => {
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
    const [formData, setFormData] = useState<Partial<Movie>>({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showtimes, setShowtimes] = useState<Showtime[]>([]);

    const handleEdit = (movie: Movie) => {
        setEditingMovie(movie);
        // Map backend data to frontend format for editing
        const mappedMovie = {
            ...movie,
            cast: movie.movieCast || movie.cast || [], // Map movieCast to cast
            trailerUrl: movie.trailerLink || movie.trailerUrl || '', // Map trailerLink to trailerUrl
            posterUrl: movie.trailerPicture || movie.posterUrl || '', // Map trailerPicture to posterUrl
            synopsis: movie.synopsis || movie.description || '' // Ensure synopsis is available
        };
        setFormData(mappedMovie);
        setShowtimes(movie.showtimes || []);
        setIsFormVisible(true);
    };

    const addShowtime = () => {
        setShowtimes([...showtimes, {
            showDate: new Date().toISOString().split('T')[0],
            showTime: "19:00",
            theaterNumber: 1,
            availableSeats: 150
        }]);
    };

    const updateShowtime = (index: number, field: keyof Showtime, value: string | number) => {
        const updatedShowtimes = [...showtimes];
        (updatedShowtimes[index] as any)[field] = value;
        setShowtimes(updatedShowtimes);
    };

    const removeShowtime = (index: number) => {
        setShowtimes(showtimes.filter((_, i) => i !== index));
    };

    const handleAddNew = () => {
        setEditingMovie(null);
        setFormData({ title: '', category: [], cast: [], director: '', producer: '', synopsis: '', posterUrl: 'https://picsum.photos/seed/newmovie/400/600', trailerUrl: '', rating: MPAA_RATING.G, durationMinutes: 120, releaseDate: new Date().toISOString().split('T')[0], showtimes: [] });
        setShowtimes([]);
        setIsFormVisible(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Map frontend data to backend expected format
            const backendData = {
                title: formData.title,
                description: formData.synopsis, // Map synopsis to description
                director: formData.director,
                producer: formData.producer,
                // Convert category string to array
                category: typeof formData.category === 'string' 
                    ? formData.category.split(',').map(s => s.trim()).filter(s => s)
                    : formData.category || [],
                // Convert cast string to array  
                cast: typeof formData.cast === 'string'
                    ? formData.cast.split(',').map(s => s.trim()).filter(s => s)
                    : formData.cast || [],
                imageUrl: formData.posterUrl, // Map posterUrl to imageUrl
                trailerUrl: formData.trailerUrl,
                reviews: formData.synopsis, // Use synopsis as reviews for now
                releaseDate: formData.releaseDate, // Send release date to backend
                durationMinutes: formData.durationMinutes, // Add duration field
                showDate: formData.releaseDate, // Keep for backward compatibility
                showTime: "19:00", // Default showtime
                hallNumber: "1", // Default hall
                ticketPrice: "12.99", // Default price
                showtimeId: "1", // Default showtime ID
                showtimes: showtimes
                    .filter(st => st.showDate && st.showTime && st.showDate.trim() !== '' && st.showTime.trim() !== '')
                    .map(st => ({
                        id: st.id ? parseInt(st.id) : null, // Convert string ID back to number for backend
                        showDate: st.showDate,
                        showTime: st.showTime,
                        theaterNumber: st.theaterNumber,
                        availableSeats: st.availableSeats
                        })) // Map to backend ShowtimeRequest format
            };            if (editingMovie) {
                // Update existing movie
                await movieApi.updateMovie(editingMovie.id, backendData);
                // Reload all movies to ensure fresh data with correct showtime IDs
                const allMovies = await movieApi.getAllMovies();
                const transformedMovies = allMovies.map((movie: any) => ({
                    id: movie.id.toString(),
                    title: movie.title,
                    category: movie.category ? [movie.category] : ['Drama'],
                    cast: movie.movieCast || movie.cast || [],
                    director: movie.director || 'Unknown Director',
                    producer: movie.producer || 'Unknown Producer',
                    synopsis: movie.synopsis || movie.description || 'No synopsis available',
                    reviews: movie.reviews ? movie.reviews.map((review: string) => ({ author: 'Reviewer', content: review })) : [],
                    posterUrl: movie.trailerPicture || `https://picsum.photos/seed/${movie.id}/400/600`,
                    trailerUrl: movie.trailerLink || movie.trailer_url || '',
                    rating: movie.mpaaRating || movie.rating || 'PG',
                    durationMinutes: movie.durationMinutes || 120,
                    releaseDate: movie.releaseDate || '2024-01-01',
                    showtimes: movie.showtimes ? movie.showtimes.map((showtime: any) => ({
                        id: showtime.id?.toString(),
                        showDate: showtime.showDate,
                        showTime: showtime.showTime,
                        theaterNumber: showtime.theaterNumber || 1,
                        availableSeats: showtime.availableSeats || 150,
                        bookedSeats: []
                    })) : []
                }));
                dispatch({ type: 'SET_MOVIES', payload: transformedMovies });
            } else {
                // Create new movie
                const newMovie = await movieApi.createMovie(backendData);
                dispatch({ type: 'ADD_MOVIE', payload: newMovie });
            }
            setIsFormVisible(false);
            setFormData({});
            setEditingMovie(null);
            setShowtimes([]);
        } catch (err: any) {
            setError(err.message || 'Failed to save movie');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (movieId: string) => {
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
            
            if (!confirm(confirmMessage)) {
                return;
            }
            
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
            dispatch({ type: 'DELETE_MOVIE', payload: movieId });
        } catch (err: any) {
            setError(err.message || 'Failed to delete movie');
        }
    };

    return (
        <div className="animate-fade-in-up">
             <button onClick={() => dispatch({type: 'NAVIGATE', payload: View.ADMIN_DASHBOARD})} className="mb-6 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition">&larr; Back to Dashboard</button>
            
            {error && (
                <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">
                    {error}
                    <button onClick={() => setError(null)} className="ml-2 text-red-300 hover:text-red-100">×</button>
                </div>
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Manage Movies</h1>
                <button onClick={handleAddNew} className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg">Add New Movie</button>
            </div>

            {isFormVisible && (
                <div className="bg-gray-900 p-6 rounded-lg mb-6">
                    <h2 className="text-2xl font-semibold mb-4">{editingMovie ? 'Edit Movie' : 'Add Movie'}</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Movie Title *</label>
                            <input type="text" placeholder="Enter movie title" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2 bg-gray-800 rounded" required/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Director</label>
                            <input type="text" placeholder="Enter director name" value={formData.director || ''} onChange={e => setFormData({...formData, director: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Producer</label>
                            <input type="text" placeholder="Enter producer name" value={formData.producer || ''} onChange={e => setFormData({...formData, producer: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Categories</label>
                            <input type="text" placeholder="Action, Drama, Comedy (comma-separated)" value={Array.isArray(formData.category) ? formData.category.join(', ') : formData.category || ''} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Cast Members</label>
                            <input type="text" placeholder="Actor 1, Actor 2, Actor 3 (comma-separated)" value={Array.isArray(formData.cast) ? formData.cast.join(', ') : formData.cast || ''} onChange={e => setFormData({...formData, cast: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Poster Image URL</label>
                            <input type="text" placeholder="https://example.com/poster.jpg" value={formData.posterUrl || ''} onChange={e => setFormData({...formData, posterUrl: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Trailer Video URL</label>
                            <input type="text" placeholder="https://youtube.com/embed/..." value={formData.trailerUrl || ''} onChange={e => setFormData({...formData, trailerUrl: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Duration (minutes)</label>
                            <input type="number" placeholder="120" value={formData.durationMinutes || ''} onChange={e => setFormData({...formData, durationMinutes: parseInt(e.target.value)})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Release Date</label>
                            <input type="date" value={formData.releaseDate || ''} onChange={e => setFormData({...formData, releaseDate: e.target.value})} className="w-full p-2 bg-gray-800 rounded"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">MPAA Rating</label>
                            <select value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value as MPAA_RATING})} className="w-full p-2 bg-gray-800 rounded">
                                <option value="">Select rating...</option>
                                {Object.values(MPAA_RATING).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Synopsis / Description</label>
                            <textarea placeholder="Enter movie plot summary and description..." value={formData.synopsis || ''} onChange={e => setFormData({...formData, synopsis: e.target.value})} className="w-full p-2 bg-gray-800 rounded h-24 resize-none"/>
                        </div>
                        
                        {/* Showtime Management Section */}
                        <div className="md:col-span-2 mt-4">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-lg font-semibold">Showtimes</h3>
                                <button type="button" onClick={addShowtime} className="bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded text-sm">
                                    Add Showtime
                                </button>
                            </div>
                            <div className="space-y-3 max-h-40 overflow-y-auto">
                                {showtimes.map((showtime, index) => (
                                    <div key={index} className="bg-gray-800 p-3 rounded">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm text-gray-300 font-medium">Showtime #{index + 1}</span>
                                            <button 
                                                type="button" 
                                                onClick={() => removeShowtime(index)}
                                                className="bg-red-600 hover:bg-red-700 text-white py-1 px-2 rounded text-sm"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                            <div>
                                                <label className="block text-xs text-gray-400 mb-1">Date</label>
                                                <input 
                                                    type="date" 
                                                    value={showtime.showDate} 
                                                    onChange={e => updateShowtime(index, 'showDate', e.target.value)}
                                                    className="w-full p-1 bg-gray-700 rounded text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-400 mb-1">Time</label>
                                                <input 
                                                    type="time" 
                                                    value={showtime.showTime} 
                                                    onChange={e => updateShowtime(index, 'showTime', e.target.value)}
                                                    className="w-full p-1 bg-gray-700 rounded text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-400 mb-1">Theater #</label>
                                                <input 
                                                    type="number" 
                                                    value={showtime.theaterNumber} 
                                                    onChange={e => updateShowtime(index, 'theaterNumber', parseInt(e.target.value) || 1)}
                                                    className="w-full p-1 bg-gray-700 rounded text-sm"
                                                    min="1"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-400 mb-1">Available Seats</label>
                                                <input 
                                                    type="number" 
                                                    value={showtime.availableSeats} 
                                                    onChange={e => updateShowtime(index, 'availableSeats', parseInt(e.target.value) || 150)}
                                                    className="w-full p-1 bg-gray-700 rounded text-sm"
                                                    min="1"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {showtimes.length === 0 && (
                                    <p className="text-gray-400 text-sm">No showtimes added yet. Click "Add Showtime" to add screening times.</p>
                                )}
                            </div>
                        </div>

                        <div className="md:col-span-2 flex justify-end gap-4">
                            <button type="button" onClick={() => setIsFormVisible(false)} className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg" disabled={loading}>Cancel</button>
                            <button type="submit" className="bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white py-2 px-4 rounded-lg" disabled={loading}>
                                {loading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-gray-900 p-4 rounded-lg overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-gray-700"><th className="p-2">Title</th><th className="p-2">Release Date</th><th className="p-2">Actions</th></tr></thead>
                    <tbody>
                        {movies.map(movie => (
                            <tr key={movie.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                <td className="p-2">{movie.title}</td><td className="p-2">{movie.releaseDate}</td>
                                <td className="p-2 flex gap-2">
                                    <button onClick={() => handleEdit(movie)} className="text-blue-400 hover:underline text-sm">Edit</button>
                                    <button onClick={() => handleDelete(movie.id)} className="text-red-400 hover:underline text-sm">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default ManageMoviesPage;
