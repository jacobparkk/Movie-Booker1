import React, { useState } from 'react';
import { AppAction, View } from '../../types';
import { authApi } from '../../services/api';

interface ForgotPasswordPageProps {
  dispatch: React.Dispatch<AppAction>;
}

const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ dispatch }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email) {
      setError('Please enter your email address');
      setLoading(false);
      return;
    }

    try {
      console.log('Sending forgot password request for:', email);
      const response = await authApi.forgotPassword(email);
      console.log('Forgot password response:', response);
      
      setSuccess(true);
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    dispatch({ type: 'NAVIGATE', payload: View.LOGIN });
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl animate-fade-in-up">
      <button
        onClick={handleBackToLogin}
        className="text-gray-400 hover:text-gray-200 mb-4 flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Login
      </button>

      <h2 className="text-3xl font-bold text-center mb-2">Forgot Password?</h2>
      <p className="text-gray-400 text-center mb-6">Enter your email and we'll send you a code to reset your password.</p>

      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/20 text-red-400 p-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-gray-400 mb-2">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
          >
            {loading ? 'Sending...' : 'Send Reset Code'}
          </button>
        </form>
      ) : (
        <div className="text-center">
          <div className="mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold mb-2">Code Sent!</h3>
          <p className="text-gray-400 mb-4">
            We've sent a password reset code to <strong>{email}</strong>
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Please check your email for the code and use it to reset your password.
          </p>
          <button
            onClick={() => {
              dispatch({ type: 'SET_RESET_PASSWORD_EMAIL', payload: email });
              dispatch({ type: 'NAVIGATE', payload: View.RESET_PASSWORD });
            }}
            className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg transition duration-300"
          >
            Continue to Reset Password
          </button>
          <p className="text-sm text-gray-500 mt-4">
            Didn't receive the email?{' '}
            <button onClick={() => setSuccess(false)} className="text-red-600 hover:underline">
              Try again
            </button>
          </p>
        </div>
      )}

      <div className="mt-6 text-center text-sm text-gray-500">
        Remember your password?{' '}
        <button onClick={handleBackToLogin} className="text-red-600 hover:underline">
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

