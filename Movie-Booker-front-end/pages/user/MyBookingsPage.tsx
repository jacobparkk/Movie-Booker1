import React, { useState, useEffect } from 'react';
import { User, Movie, AppAction, Booking } from '../../types';
import { bookingApi } from '../../services/api';

interface MyBookingsPageProps {
  user: User;
  movies: Movie[];
  dispatch: React.Dispatch<AppAction>;
}

const MyBookingsPage: React.FC<MyBookingsPageProps> = ({ user, movies, dispatch }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');

  // Load bookings from API
  useEffect(() => {
    const loadBookings = async () => {
      try {
        setLoading(true);
        const userBookings = await bookingApi.getUserBookings(user.id);
        setBookings(userBookings);
      } catch (err) {
        console.error('Failed to load bookings:', err);
        setError('Failed to load bookings');
        // Fallback to user bookings from localStorage/state
        setBookings(user.bookings || []);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [user.id, user.bookings]);

  const getMovieTitle = (movieId: string) => {
    const movie = movies.find(m => m.id === movieId);
    return movie ? movie.title : 'Unknown Movie';
  };

  const getShowtimeDetails = (movieId: string, showtimeId: string) => {
    const movie = movies.find(m => m.id === movieId);
    if (!movie) return 'Unknown Showtime';
    
    const showtime = movie.showtimes.find(st => st.id === showtimeId);
    if (!showtime) return 'Unknown Showtime';
    
    return `${showtime.showDate} at ${showtime.showTime}`;
  };

  // Separate bookings into current and history based on showtime date
  const categorizeBookings = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const current: Booking[] = [];
    const history: Booking[] = [];

    bookings.forEach(booking => {
      // Try to get the showtime date
      let showtimeDate: Date | null = null;

      if (booking.showDate) {
        showtimeDate = new Date(booking.showDate);
      } else if (booking.movieId && booking.showtimeId) {
        const movie = movies.find(m => m.id === booking.movieId);
        if (movie) {
          const showtime = movie.showtimes.find(st => st.id === booking.showtimeId);
          if (showtime) {
            showtimeDate = new Date(showtime.showDate);
          }
        }
      }

      if (showtimeDate) {
        showtimeDate.setHours(0, 0, 0, 0);
        if (showtimeDate >= today) {
          current.push(booking);
        } else {
          history.push(booking);
        }
      } else {
        // If we can't determine the date, put in current by default
        current.push(booking);
      }
    });

    // Sort by booking date (most recent first)
    current.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
    history.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());

    return { current, history };
  };

  const { current: currentBookings, history: pastBookings } = categorizeBookings();
  const displayedBookings = activeTab === 'current' ? currentBookings : pastBookings;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <button 
            onClick={() => dispatch({ type: 'NAVIGATE', payload: 0 })} // Navigate to HOME
            className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded"
          >
            Back to Home
          </button>
        </div>

        {/* Tabs for Current and History */}
        <div className="flex gap-4 mb-6 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('current')}
            className={`pb-3 px-4 font-semibold transition-all ${
              activeTab === 'current'
                ? 'text-red-500 border-b-2 border-red-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Current Bookings
            {currentBookings.length > 0 && (
              <span className="ml-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                {currentBookings.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`pb-3 px-4 font-semibold transition-all ${
              activeTab === 'history'
                ? 'text-red-500 border-b-2 border-red-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            History
            {pastBookings.length > 0 && (
              <span className="ml-2 bg-gray-600 text-white text-xs px-2 py-1 rounded-full">
                {pastBookings.length}
              </span>
            )}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <p className="text-gray-400">Loading bookings...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-red-400">{error}</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-xl text-gray-400 mb-4">No bookings yet</h2>
            <p className="text-gray-500">Book your first movie to see it here!</p>
          </div>
        ) : displayedBookings.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-xl text-gray-400 mb-4">
              {activeTab === 'current' ? 'No current bookings' : 'No booking history'}
            </h2>
            <p className="text-gray-500">
              {activeTab === 'current' 
                ? 'Book a movie to see upcoming showtimes here!' 
                : 'Your past bookings will appear here after the showtime has passed.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {displayedBookings.map((booking) => (
              <div key={booking.id} className={`rounded-lg p-6 ${
                activeTab === 'current' 
                  ? 'bg-gray-800 border-l-4 border-green-500' 
                  : 'bg-gray-800/50 border-l-4 border-gray-600'
              }`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white">{booking.movieTitle || getMovieTitle(booking.movieId)}</h3>
                      {activeTab === 'history' && (
                        <span className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded">
                          Past
                        </span>
                      )}
                    </div>
                    <p className="text-gray-400">
                      {booking.showDate && booking.showTime 
                        ? `${booking.showDate} at ${booking.showTime}`
                        : getShowtimeDetails(booking.movieId, booking.showtimeId)
                      }
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-400">${booking.totalPrice.toFixed(2)}</p>
                    <p className="text-sm text-gray-400">Booking ID: {booking.id}</p>
                  </div>
                </div>
                
                <div className="border-t border-gray-700 pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-300">Status:</span>
                    <span className="font-mono">{booking.status || 'Confirmed'}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-300">Booking Date:</span>
                    <span>{new Date(booking.bookingDate).toLocaleDateString()}</span>
                  </div>
                  {booking.tickets && booking.tickets.length > 0 && (
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-300">Seats:</span>
                      <span className="font-mono">
                        {booking.tickets.map(ticket => ticket.seatNumber).join(', ')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Total Amount:</span>
                    <span className="text-green-400 font-bold">
                      ${booking.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;