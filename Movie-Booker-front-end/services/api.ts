// API service functions to communicate with the Spring Boot backend
const API_BASE_URL = 'http://localhost:8080';

// Movie API Functions
export const movieApi = {
  // Get all movies
  getAllMovies: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies`);
    if (!response.ok) {
      throw new Error('Failed to fetch movies');
    }
    return response.json();
  },

  // Get now playing movies
  getNowPlayingMovies: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/now-playing`);
    if (!response.ok) {
      throw new Error('Failed to fetch now playing movies');
    }
    return response.json();
  },

  // Get coming soon movies
  getComingSoonMovies: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/coming-soon`);
    if (!response.ok) {
      throw new Error('Failed to fetch coming soon movies');
    }
    return response.json();
  },

  // Get movie by ID
  getMovieById: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch movie with ID ${id}`);
    }
    return response.json();
  },

  // Search movies
  searchMovies: async (keyword: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies?keyword=${encodeURIComponent(keyword)}`);
    if (!response.ok) {
      throw new Error('Failed to search movies');
    }
    return response.json();
  },

  // Create new movie
  createMovie: async (movieData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(movieData),
    });
    if (!response.ok) {
      throw new Error('Failed to create movie');
    }
    return response.json();
  },

  // Update existing movie
  updateMovie: async (id: string, movieData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(movieData),
    });
    if (!response.ok) {
      throw new Error(`Failed to update movie with ID ${id}`);
    }
    return response.json();
  },

  // Delete movie
  deleteMovie: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete movie with ID ${id}`);
    }
    // DELETE returns no content (204), so don't try to parse JSON
    return;
  },

  // Search and filter movies
  searchAndFilterMovies: async (title?: string, category?: string, showDate?: string) => {
    const params = new URLSearchParams();
    if (title) params.append('title', title);
    if (category) params.append('category', category);
    if (showDate) params.append('showDate', showDate);
    
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/search?${params.toString()}`);
    if (!response.ok) {
      throw new Error('Failed to search and filter movies');
    }
    return response.json();
  },
  
  // Get all distinct show dates for a movie
  getShowDates: async (movieId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/${movieId}/showdates`);
    if (!response.ok) {
      throw new Error(`Failed to fetch show dates for movie ${movieId}`);
    }
    return response.json();
  },

  // Get showtimes for a movie on a specific date (YYYY-MM-DD)
  getShowtimesForDate: async (movieId: string, date: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/movies/${movieId}/showtimes?date=${encodeURIComponent(date)}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch showtimes for movie ${movieId} on ${date}`);
    }
    return response.json();
  },
};

// Booking API Functions
export const bookingApi = {
  // Create a new booking
  createBooking: async (bookingData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData),
    });
    if (!response.ok) {
      throw new Error('Failed to create booking');
    }
    return response.json();
  },

  // Get bookings for a specific user
  getUserBookings: async (userId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings/user/${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch user bookings');
    }
    return response.json();
  },

  // Get all bookings (admin)
  getAllBookings: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings`);
    if (!response.ok) {
      throw new Error('Failed to fetch bookings');
    }
    return response.json();
  },

  // Cancel a booking
  cancelBooking: async (bookingId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings/${bookingId}/cancel`, {
      method: 'PUT',
    });
    if (!response.ok) {
      throw new Error('Failed to cancel booking');
    }
  },
};

// Showtime API Functions
export const showtimeApi = {
  // Get all showtimes
  getAllShowtimes: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/showtimes`);
    if (!response.ok) {
      throw new Error('Failed to fetch showtimes');
    }
    return response.json();
  },

  // Create new showtime
  createShowtime: async (showtimeData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/showtimes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(showtimeData),
    });
    if (!response.ok) {
      throw new Error('Failed to create showtime');
    }
    return response.json();
  },
};

// Authentication API Functions
export const authApi = {
  // Login user
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }
    
    return data;
  },

  // Register user
  register: async (userData: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    paymentCard?: {
      cardType?: string;
      cardNumber?: string;
      cardHolderName?: string;
      expiryDate?: string;
      cvv?: string;
    };
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }
    
    return data;
  },

  // Check if user exists
  checkUser: async (email: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/check-user/${encodeURIComponent(email)}`);
    if (!response.ok) {
      throw new Error('Failed to check user');
    }
    return response.json();
  },

  // Get user profile
  getProfile: async (userId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch user profile');
    }
    const data = await response.json();
    return data.user;
  },

  // Forgot password - send reset email
  forgotPassword: async (email: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to send reset email');
    }
    
    return data;
  },

  // Reset password with token
  resetPassword: async (token: string, newPassword: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, newPassword }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to reset password');
    }
    
    return data;
  },

  // Admin endpoints
  getAllUsers: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/admin/users`);
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    return response.json();
  },

  updateUser: async (userId: string, userData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/admin/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update user');
    }
    
    return data;
  },

  deleteUser: async (userId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/admin/users/${userId}`, {
      method: 'DELETE',
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete user');
    }
    
    return data;
  },

  // Update user profile (for logged-in user)
  updateProfile: async (userId: string, profileData: {
    firstName: string;
    lastName: string;
    password?: string;
    phone?: string | null;
    street?: string | null;
    city?: string | null;
    state?: string | null;
    zipCode?: string | null;
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(profileData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update profile');
    }
    
    return data;
  },

  // Get payment card for a user
  getPaymentCard: async (userId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}/payment-card`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null; // No payment card found
      }
      throw new Error('Failed to fetch payment card');
    }
    
    const text = await response.text();
    if (!text || text === 'null') {
      return null;
    }
    
    return JSON.parse(text);
  },

  // Get all payment cards for a user
  getAllPaymentCards: async (userId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}/payment-cards`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch payment cards');
    }
    
    const data = await response.json();
    return data || [];
  },

  // Add a new payment card
  addPaymentCard: async (userId: string, cardData: {
    cardType: string;
    cardNumber: string;
    cardHolderName: string;
    expiryDate: string;
    cvv: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}/payment-cards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cardData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to add payment card');
    }
    
    return data;
  },

  // Update a specific payment card
  updateSpecificPaymentCard: async (userId: string, cardId: string, cardData: {
    cardType: string;
    cardNumber: string;
    cardHolderName: string;
    expiryDate: string;
    cvv: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}/payment-cards/${cardId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cardData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update payment card');
    }
    
    return data;
  },

  // Delete a payment card
  deletePaymentCard: async (userId: string, cardId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}/payment-cards/${cardId}`, {
      method: 'DELETE',
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete payment card');
    }
    
    return data;
  },

  // Update payment card for a user (legacy - single card)
  updatePaymentCard: async (userId: string, cardData: {
    cardType?: string;
    cardNumber?: string;
    cardHolderName?: string;
    expiryDate?: string;
    cvv?: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/profile/${userId}/payment-card`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cardData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update payment card');
    }
    
    return data;
  },
};

// Promotions API Functions
export const promotionApi = {
  // Get all promotions
  getAllPromotions: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/promotions`);
    if (!response.ok) {
      throw new Error('Failed to fetch promotions');
    }
    return response.json();
  },

  // Create new promotion
  createPromotion: async (promotionData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/promotions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(promotionData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create promotion');
    }
    
    return data;
  },

  // Update promotion
  updatePromotion: async (promotionId: string, promotionData: any) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/promotions/${promotionId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(promotionData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update promotion');
    }
    
    return data;
  },

  // Delete promotion
  deletePromotion: async (promotionId: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/promotions/${promotionId}`, {
      method: 'DELETE',
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete promotion');
    }
    
    return data;
  },

  // Send promotion email to subscribed users
  sendPromotionEmail: async (promoCode: string, description: string, validUntil: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/promotions/admin/send-promotion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        promoCode,
        description,
        validUntil,
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'Failed to send promotion email');
    }
    
    return response.text();
  },

  // Validate promotion code
  validatePromotion: async (code: string) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/promotions/validate?code=${encodeURIComponent(code)}`);
    if (!response.ok) {
      throw new Error('Failed to validate promotion code');
    }
    return response.json();
  },
};

// Pricing API functions
export const pricingApi = {
  // Get all pricing settings
  getAllPricing: async () => {
    const response = await fetch(`${API_BASE_URL}/api/v1/pricing`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch pricing settings');
    }
    
    return response.json();
  },

  // Update multiple pricing settings
  updatePricing: async (pricingData: any, updatedBy?: number) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/pricing/batch`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pricing: pricingData,
        updatedBy,
      }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update pricing settings');
    }
    
    return data;
  },

  // Update single pricing setting
  updateSinglePricing: async (key: string, value: number, updatedBy?: number) => {
    const response = await fetch(`${API_BASE_URL}/api/v1/pricing/${key}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        value,
        updatedBy,
      }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update pricing setting');
    }
    
    return data;
  },
};

// Helper function for error handling
export const handleApiError = (error: any) => {
  console.error('API Error:', error);
  // You can add more sophisticated error handling here
  return error.message || 'An unexpected error occurred';
};