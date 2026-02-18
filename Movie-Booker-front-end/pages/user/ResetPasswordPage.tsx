import React, { useState, useEffect } from 'react';
import { AppAction, View } from '../../types';
import { authApi } from '../../services/api';

interface ResetPasswordPageProps {
  dispatch: React.Dispatch<AppAction>;
  email?: string;
  token?: string;
}

const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ dispatch, email, token }) => {
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validatePassword = (password: string) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasMinLength = password.length >= 8;
    
    return {
      hasUpperCase,
      hasNumber,
      hasSpecialChar,
      hasMinLength,
      isValid: hasUpperCase && hasNumber && hasSpecialChar && hasMinLength
    };
  };

  // Set token from prop if provided
  useEffect(() => {
    if (token) {
      console.log('Token received from App state:', token);
      setCode(token);
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!code) {
      setError('Please enter the verification code or use the link from your email');
      setLoading(false);
      return;
    }

    // Validate password requirements
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      const missing = [];
      if (!passwordValidation.hasMinLength) missing.push('at least 8 characters');
      if (!passwordValidation.hasUpperCase) missing.push('one uppercase letter');
      if (!passwordValidation.hasNumber) missing.push('one number');
      if (!passwordValidation.hasSpecialChar) missing.push('one special character');
      setError(`Password must contain: ${missing.join(', ')}`);
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      console.log('Resetting password with token:', code);
      const response = await authApi.resetPassword(code, newPassword);
      console.log('Reset password response:', response);
      
      setSuccess(true);
    } catch (err: any) {
      console.error('Reset password error:', err);
      setError(err.message || 'Failed to reset password. The token may be expired or invalid.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    dispatch({ type: 'NAVIGATE', payload: View.LOGIN });
  };

  const handleBackToForgotPassword = () => {
    dispatch({ type: 'NAVIGATE', payload: View.FORGOT_PASSWORD });
  };

  // Auto-redirect to login after successful password reset
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        handleBackToLogin();
      }, 3000); // Redirect after 3 seconds
      
      return () => clearTimeout(timer);
    }
  }, [success]);

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl animate-fade-in-up text-center">
        <div className="mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold mb-4 text-green-500">Password Reset Successful!</h2>
        <p className="text-gray-400 mb-4">
          Your password has been successfully reset. You can now log in with your new password.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Redirecting to login page in 3 seconds...
        </p>
        <button
          onClick={handleBackToLogin}
          className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg transition duration-300"
        >
          Continue to Login Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl animate-fade-in-up">
      <button
        onClick={handleBackToForgotPassword}
        className="text-gray-400 hover:text-gray-200 mb-4 flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </button>

      <h2 className="text-3xl font-bold text-center mb-2">Reset Your Password</h2>
      {email ? (
        <>
          <p className="text-gray-400 text-center mb-2">Enter the code from the email sent to:</p>
          <p className="text-gray-300 text-center mb-6 font-semibold">{email}</p>
        </>
      ) : (
        <p className="text-gray-400 text-center mb-6">Enter your new password below</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-500/20 text-red-400 p-3 rounded-lg">
            {error}
          </div>
        )}

        {!code && (
          <div>
            <label htmlFor="code" className="block text-gray-400 mb-2">
              Reset Token <span className="text-red-500">*</span>
              <span className="text-xs block text-gray-500 mt-1">
                (Copy from email if you didn't click the link)
              </span>
            </label>
            <input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste token from email"
              required
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
        )}

        {code && (
          <div className="bg-green-900/20 border border-green-700 p-3 rounded-lg">
            <p className="text-green-400 text-sm flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Reset token detected! You can now enter your new password.
            </p>
          </div>
        )}

        <div>
          <label htmlFor="newPassword" className="block text-gray-400 mb-2">New Password <span className="text-red-500">*</span></label>
          <input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            required
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
          />
          <div className="mt-2 text-xs space-y-1">
            <p className={`${validatePassword(newPassword).hasMinLength ? 'text-green-500' : 'text-gray-500'}`}>✓ At least 8 characters</p>
            <p className={`${validatePassword(newPassword).hasUpperCase ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one uppercase letter</p>
            <p className={`${validatePassword(newPassword).hasNumber ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one number</p>
            <p className={`${validatePassword(newPassword).hasSpecialChar ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one special character (!@#$%^&*)</p>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-gray-400 mb-2">Confirm New Password <span className="text-red-500">*</span></label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
        >
          {loading ? 'Resetting Password...' : 'Reset Password'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-500">
        Didn't receive the code?{' '}
        <button onClick={handleBackToForgotPassword} className="text-red-600 hover:underline">
          Request a new code
        </button>
      </div>
    </div>
  );
};

export default ResetPasswordPage;

