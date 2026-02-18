

export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum AgeCategory {
  CHILD = 'Child',
  ADULT = 'Adult',
  SENIOR = 'Senior',
}

export enum MPAA_RATING {
    G = 'G',
    PG = 'PG',
    PG13 = 'PG-13',
    R = 'R',
    NC17 = 'NC-17'
}

export interface User {
  id: string;
  email: string;
  password?: string; // Should not be stored in frontend state long-term
  name: string;
  phone: string;
  role: Role;
  paymentMethods?: PaymentMethod[];
  address?: Address;
  subscribedToPromotions: boolean;
  bookings?: Booking[]; // User's booking history
}

export interface PaymentMethod {
  id: string;
  cardType: string;
  cardNumber: string; // last 4 digits
  expirationDate: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Movie {
  id: string;
  title: string;
  description?: string;
  category: string[];
  cast?: string[]; // Frontend field
  movieCast?: string[]; // Backend field
  director: string;
  producer: string;
  synopsis: string;
  reviews: { author: string; content: string }[];
  posterUrl?: string; // Frontend field
  trailerPicture?: string; // Backend field
  trailerUrl?: string; // Frontend field  
  trailerLink?: string; // Backend field
  rating?: MPAA_RATING;
  mpaaRating?: string; // Backend field
  durationMinutes: number;
  releaseDate: string;
  showtimes: Showtime[];
}

export interface Showtime {
  id?: string;
  showDate: string; // Date in "YYYY-MM-DD" format
  showTime: string; // Time in "HH:MM" format  
  theaterNumber: number; // Theater/auditorium number (location)
  availableSeats: number;
  bookedSeats?: string[]; // e.g., ['A1', 'B5'] - for booking functionality
}

export interface Seat {
  id: string; // e.g., 'A1'
  ageCategory: AgeCategory;
  price: number;
}

export interface Booking {
  id: string;
  userId?: string;
  userName?: string;
  movieId?: string;
  movieTitle?: string;
  showtimeId?: string;
  showDate?: string;
  showTime?: string;
  seats?: Seat[]; // Optional for backward compatibility
  tickets?: TicketInfo[]; // New tickets structure from backend
  totalPrice: number;
  bookingDate: string;
  status?: string;
}

export interface TicketInfo {
  seatNumber: string;
  ticketType: string;
  price: number;
}

export interface Promotion {
  id: string;
  code: string;
  description: string;
  discountPercentage: number;
}

export enum View {
  HOME,
  LOGIN,
  REGISTER,
  REGISTRATION_CONFIRMATION,
  EDIT_PROFILE,
  BOOKING,
  PAYMENT_INFO,
  ORDER_CONFIRMATION,
  MOVIE_DETAILS,
  MY_BOOKINGS,
  ADMIN_DASHBOARD,
  ADMIN_MOVIES,
  ADMIN_USERS,
  ADMIN_PROMOTIONS,
  ADMIN_PRICING,
  FORGOT_PASSWORD,
  RESET_PASSWORD,
}

export interface AppState {
    currentView: View;
    currentUser: User | null;
    movies: Movie[];
    users: User[];
    promotions: Promotion[];
    selectedMovieId?: string;
    bookingDetails?: Partial<Booking>;
    searchTerm: string;
    loading: boolean;
    error: string | null;
    registrationData?: { email: string; password: string };
    registrationCredentials?: { email: string; password: string };
    resetPasswordEmail?: string;
    resetPasswordToken?: string;
}

export type AppAction =
    | { type: 'NAVIGATE'; payload: View }
    | { type: 'LOGIN'; payload: User }
    | { type: 'LOGOUT' }
    | { type: 'SET_MOVIES'; payload: Movie[] }
    | { type: 'ADD_MOVIE'; payload: Movie }
    | { type: 'UPDATE_MOVIE'; payload: Movie }
    | { type: 'DELETE_MOVIE'; payload: string }
    | { type: 'SET_USERS'; payload: User[] }
    | { type: 'UPDATE_USER'; payload: User }
    | { type: 'SET_PROMOTIONS'; payload: Promotion[] }
    | { type: 'ADD_PROMOTION'; payload: Promotion }
    | { type: 'DELETE_PROMOTION'; payload: string }
    | { type: 'START_BOOKING'; payload: { movieId: string } }
    | { type: 'VIEW_MOVIE_DETAILS'; payload: { movieId: string } }
    | { type: 'SET_BOOKING_DETAILS'; payload: Partial<Booking> }
    | { type: 'CONFIRM_BOOKING'; payload: Booking }
    | { type: 'REGISTER_USER'; payload: User }
    | { type: 'SET_SEARCH_TERM'; payload: string }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_ERROR'; payload: string | null }
    | { type: 'NAVIGATE_TO_REGISTER_WITH_EMAIL'; payload: { email: string; password: string } }
    | { type: 'NAVIGATE_TO_CONFIRMATION_WITH_CREDENTIALS'; payload: { email: string; password: string } }
    | { type: 'SET_RESET_PASSWORD_EMAIL'; payload: string }
    | { type: 'SET_RESET_PASSWORD_TOKEN'; payload: string };