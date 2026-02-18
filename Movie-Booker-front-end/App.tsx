import React, { useReducer, useCallback, useEffect } from 'react';
import { AppState, AppAction, View, User, Movie, Promotion } from './types';
import { USERS_DATA, PROMOTIONS_DATA } from './constants';
import { movieApi } from './services/api';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/user/HomePage';
import LoginPage from './pages/user/LoginPage';
import RegistrationPage from './pages/user/RegistrationPage';
import RegistrationConfirmationPage from './pages/user/RegistrationConfirmationPage';
import EditProfilePage from './pages/user/EditProfilePage';
import BookingPage from './pages/user/BookingPage';
import PaymentInfoPage from './pages/user/PaymentInfoPage';
import MovieDetailPage from './pages/user/MovieDetailPage';
import OrderConfirmationPage from './pages/user/OrderConfirmationPage';
import MyBookingsPage from './pages/user/MyBookingsPage';
import ForgotPasswordPage from './pages/user/ForgotPasswordPage';
import ResetPasswordPage from './pages/user/ResetPasswordPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageMoviesPage from './pages/admin/ManageMoviesPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManagePromotionsPage from './pages/admin/ManagePromotionsPage';
import ManagePricingPage from './pages/admin/ManagePricingPage';


// Function to load user from localStorage
const loadUserFromLocalStorage = (): User | null => {
  try {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error('Error loading user from localStorage:', error);
    return null;
  }
};

// Function to save user to localStorage
const saveUserToLocalStorage = (user: User | null): void => {
  try {
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
  } catch (error) {
    console.error('Error saving user to localStorage:', error);
  }
};

const initialUser = loadUserFromLocalStorage();

const initialState: AppState = {
  currentView: View.HOME,
  currentUser: initialUser,
  movies: [],
  users: USERS_DATA,
  promotions: PROMOTIONS_DATA,
  searchTerm: '',
  loading: false,
  error: null,
  registrationData: undefined,
  registrationCredentials: undefined,
  resetPasswordEmail: undefined,
  resetPasswordToken: undefined,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'NAVIGATE':
      return { 
        ...state, 
        currentView: action.payload,
        // Clear search term when navigating away from the home view for better UX
        searchTerm: action.payload === View.HOME ? state.searchTerm : '',
      };
    case 'LOGIN':
      saveUserToLocalStorage(action.payload);
      return { ...state, currentUser: action.payload, currentView: action.payload.role === 'ADMIN' ? View.ADMIN_DASHBOARD : View.HOME };
    case 'LOGOUT':
      saveUserToLocalStorage(null);
      return { ...state, currentUser: null, currentView: View.HOME, searchTerm: '' };
    case 'REGISTER_USER':
      saveUserToLocalStorage(action.payload);
      return { ...state, users: [...state.users, action.payload], currentUser: action.payload, currentView: View.HOME };
    case 'UPDATE_USER':
        const updatedCurrentUser = state.currentUser?.id === action.payload.id ? action.payload : state.currentUser;
        if (updatedCurrentUser && state.currentUser?.id === action.payload.id) {
            saveUserToLocalStorage(updatedCurrentUser);
        }
        return {
            ...state,
            users: state.users.map(u => u.id === action.payload.id ? action.payload : u),
            currentUser: updatedCurrentUser,
        };
    case 'SET_MOVIES':
      return { ...state, movies: action.payload };
    case 'ADD_MOVIE':
      return { ...state, movies: [...state.movies, action.payload] };
    case 'UPDATE_MOVIE':
      return { ...state, movies: state.movies.map(m => m.id === action.payload.id ? action.payload : m) };
    case 'DELETE_MOVIE':
      return { ...state, movies: state.movies.filter(m => m.id !== action.payload) };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_PROMOTION':
      return { ...state, promotions: [...state.promotions, action.payload] };
    case 'DELETE_PROMOTION':
      return { ...state, promotions: state.promotions.filter(p => p.id !== action.payload) };
    case 'START_BOOKING':
      return { ...state, selectedMovieId: action.payload.movieId, currentView: View.BOOKING, bookingDetails: {} };
    case 'VIEW_MOVIE_DETAILS':
      return { ...state, selectedMovieId: action.payload.movieId, currentView: View.MOVIE_DETAILS };
    case 'SET_BOOKING_DETAILS':
      return { ...state, bookingDetails: { ...state.bookingDetails, ...action.payload } };
    case 'SET_RESET_PASSWORD_EMAIL':
      return { ...state, resetPasswordEmail: action.payload };
    case 'SET_RESET_PASSWORD_TOKEN':
      return { ...state, resetPasswordToken: action.payload };
    case 'CONFIRM_BOOKING':
        // Update movie showtimes with booked seats
        const updatedMovies = state.movies.map(movie => {
            if (movie.id === action.payload.movieId) {
                const updatedShowtimes = movie.showtimes.map(st => {
                    if (st.id === action.payload.showtimeId) {
                        return { ...st, bookedSeats: [...st.bookedSeats, ...action.payload.seats.map(s => s.id)] };
                    }
                    return st;
                });
                return { ...movie, showtimes: updatedShowtimes };
            }
            return movie;
        });

        // Note: Booking is now saved to database via API call in BookingPage
        // No need to update user's booking list here as it will be loaded from API

        return { 
            ...state, 
            bookingDetails: action.payload, 
            movies: updatedMovies, 
            currentView: View.ORDER_CONFIRMATION 
        };
    case 'SET_SEARCH_TERM':
        return { ...state, searchTerm: action.payload };
    case 'NAVIGATE_TO_REGISTER_WITH_EMAIL':
        return { 
          ...state, 
          currentView: View.REGISTER, 
          registrationData: { email: action.payload.email, password: action.payload.password }
        };
    case 'NAVIGATE_TO_CONFIRMATION_WITH_CREDENTIALS':
        return {
          ...state,
          currentView: View.REGISTRATION_CONFIRMATION,
          registrationCredentials: { email: action.payload.email, password: action.payload.password }
        };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const dispatchAction = useCallback((action: AppAction) => {
    dispatch(action);
  }, []);

  // Load movies from backend API on app start
  useEffect(() => {
    const loadMovies = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      try {
        const movies = await movieApi.getAllMovies();
        
        // Transform backend movie data to match frontend types
        // Get today's date for filtering
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison
        
        const transformedMovies = movies.map((movie: any) => ({
          id: movie.id.toString(),
          title: movie.title,
          category: movie.category ? [movie.category] : ['Drama'],
          cast: movie.movieCast || [],
          director: movie.director || 'Unknown Director',
          producer: movie.producer || 'Unknown Producer',
          synopsis: movie.synopsis || movie.description || 'No synopsis available',
          reviews: movie.reviews ? movie.reviews.map((review: string) => ({ author: 'Reviewer', content: review })) : [],
          posterUrl: movie.trailerPicture || `https://picsum.photos/seed/${movie.id}/400/600`,
          trailerUrl: movie.trailerLink || movie.trailer_url || '',
          rating: movie.mpaaRating || movie.rating || 'PG',
          durationMinutes: movie.durationMinutes || 120,
          releaseDate: movie.releaseDate || '2024-01-01',
          showtimes: movie.showtimes ? movie.showtimes
            .filter((showtime: any) => {
              // Filter out past showtimes on the frontend as well
              const showtimeDate = new Date(showtime.showDate || showtime.show_date);
              showtimeDate.setHours(0, 0, 0, 0);
              return showtimeDate >= today;
            })
            .map((showtime: any) => ({
            id: showtime.id?.toString() || showtime.showtime_id?.toString(),
            showDate: showtime.showDate || showtime.show_date,
            showTime: showtime.showTime || showtime.show_time,
            theaterNumber: showtime.theaterNumber || showtime.theater_number || 1,
            availableSeats: showtime.availableSeats || showtime.available_seats || 150,
            bookedSeats: []
          })) : []
        }));
        
        dispatch({ type: 'SET_MOVIES', payload: transformedMovies });
      } catch (error) {
        console.error('Failed to load movies:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load movies from server' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadMovies();
  }, []);

  // Handle initial view based on persisted user
  useEffect(() => {
    if (state.currentUser && state.currentView === View.HOME && state.currentUser.role === 'ADMIN') {
      dispatch({ type: 'NAVIGATE', payload: View.ADMIN_DASHBOARD });
    }
  }, [state.currentUser]);

  // Check for reset password token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resetToken = params.get('token');
    
    if (resetToken) {
      console.log('Reset password token detected in URL:', resetToken);
      // Store token in state
      dispatch({ type: 'SET_RESET_PASSWORD_TOKEN', payload: resetToken });
      // Navigate to reset password page
      dispatch({ type: 'NAVIGATE', payload: View.RESET_PASSWORD });
      // Clear the URL parameters to avoid confusion
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const renderView = () => {
    const selectedMovie = state.movies.find(m => m.id === state.selectedMovieId);

    switch (state.currentView) {
      case View.HOME:
        return <HomePage movies={state.movies} searchTerm={state.searchTerm} loading={state.loading} error={state.error} dispatch={dispatchAction} />;
      case View.LOGIN:
        return <LoginPage users={state.users} dispatch={dispatchAction} />;
      case View.REGISTER:
        return <RegistrationPage dispatch={dispatchAction} prefilledData={state.registrationData} />;
      case View.REGISTRATION_CONFIRMATION:
        return <RegistrationConfirmationPage dispatch={dispatchAction} credentials={state.registrationCredentials} />;
      case View.FORGOT_PASSWORD:
        return <ForgotPasswordPage dispatch={dispatchAction} />;
      case View.RESET_PASSWORD:
        return <ResetPasswordPage dispatch={dispatchAction} email={state.resetPasswordEmail || ''} token={state.resetPasswordToken} />;
      case View.EDIT_PROFILE:
        return state.currentUser ? <EditProfilePage user={state.currentUser} dispatch={dispatchAction} /> : <LoginPage users={state.users} dispatch={dispatchAction} />;
      case View.MY_BOOKINGS:
        return state.currentUser ? <MyBookingsPage user={state.currentUser} movies={state.movies} dispatch={dispatchAction} /> : <LoginPage users={state.users} dispatch={dispatchAction} />;
      case View.BOOKING:
        return selectedMovie ? <BookingPage movie={selectedMovie} currentUser={state.currentUser} dispatch={dispatchAction} /> : <HomePage movies={state.movies} searchTerm={state.searchTerm} loading={state.loading} error={state.error} dispatch={dispatchAction} />;
      case View.PAYMENT_INFO:
        return selectedMovie ? <PaymentInfoPage booking={state.bookingDetails || {}} movie={selectedMovie} currentUser={state.currentUser} dispatch={dispatchAction} /> : <HomePage movies={state.movies} searchTerm={state.searchTerm} loading={state.loading} error={state.error} dispatch={dispatchAction} />;
      case View.MOVIE_DETAILS:
        return selectedMovie ? <MovieDetailPage movie={selectedMovie} dispatch={dispatchAction} /> : <HomePage movies={state.movies} searchTerm={state.searchTerm} loading={state.loading} error={state.error} dispatch={dispatchAction} />;
      case View.ORDER_CONFIRMATION:
        return <OrderConfirmationPage booking={state.bookingDetails} movie={selectedMovie} dispatch={dispatchAction} />;
      case View.ADMIN_DASHBOARD:
        return <AdminDashboardPage dispatch={dispatchAction} />;
      case View.ADMIN_MOVIES:
        return <ManageMoviesPage movies={state.movies} dispatch={dispatchAction} />;
      case View.ADMIN_USERS:
        return <ManageUsersPage users={state.users} dispatch={dispatchAction} />;
      case View.ADMIN_PROMOTIONS:
        return <ManagePromotionsPage promotions={state.promotions} dispatch={dispatchAction} />;
      case View.ADMIN_PRICING:
        return <ManagePricingPage dispatch={dispatchAction} />;
      default:
        return <HomePage movies={state.movies} searchTerm={state.searchTerm} loading={state.loading} error={state.error} dispatch={dispatchAction} />;
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-200 flex flex-col">
      <Header currentUser={state.currentUser} searchTerm={state.searchTerm} dispatch={dispatchAction} />
      <main className="flex-grow container mx-auto px-4 py-8">
        {renderView()}
      </main>
      <Footer />
    </div>
  );
}