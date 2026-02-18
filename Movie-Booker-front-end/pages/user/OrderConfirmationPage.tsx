import React from 'react';
import { AppAction, View, Movie } from '../../types';

interface OrderConfirmationPageProps {
  booking?: Partial<any>;
  movie?: Movie;
  dispatch: React.Dispatch<AppAction>;
}

const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ booking, movie, dispatch }) => {
  if (!booking || !movie) {
    return (
      <div className="text-center animate-fade-in-up">
        <h1 className="text-3xl font-bold text-red-500">Booking Error</h1>
        <p className="mt-4">We couldn't find your booking details. Please try again.</p>
        <button onClick={() => dispatch({ type: 'NAVIGATE', payload: View.HOME })} className="mt-6 bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-gray-900 rounded-2xl shadow-lg p-8 animate-fade-in-up">
      <div className="text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-green-400 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h1 className="text-4xl font-extrabold mt-4 text-green-400">Booking Confirmed!</h1>
        <p className="text-gray-300 mt-2">Your e-tickets have been sent to your email.</p>
      </div>
      <div className="mt-8 border-t border-gray-700 pt-6">
        <h2 className="text-2xl font-bold text-gray-100 mb-4">Order Summary</h2>
        <div className="bg-gray-800/50 p-6 rounded-lg">
          <p className="mb-2"><strong className="text-gray-300">Booking Number:</strong> <span className="font-mono text-amber-400">{booking.id}</span></p>
          <p className="mb-2"><strong className="text-gray-300">Movie:</strong> {movie.title}</p>
          <p className="mb-2"><strong className="text-gray-300">Showtime:</strong> {booking.showDate && booking.showTime ? new Date(`${booking.showDate}T${booking.showTime}`).toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}</p>
          <p className="mb-2"><strong className="text-gray-300">Seats:</strong> {booking.seats.map((s: any) => s.id).join(', ')}</p>
          <p className="mt-4 text-2xl font-bold"><strong className="text-gray-300">Total Paid:</strong> ${booking.totalPrice.toFixed(2)}</p>
        </div>
      </div>
      <div className="text-center mt-8">
        <button onClick={() => dispatch({ type: 'NAVIGATE', payload: View.HOME })} className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105">
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
