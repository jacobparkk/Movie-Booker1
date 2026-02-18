import React, { useState } from 'react';
import { AppAction, View, User, Role } from '../../types';
import { authApi } from '../../services/api';

interface LoginPageProps {
  users: User[];
  dispatch: React.Dispatch<AppAction>;
}

const LoginPage: React.FC<LoginPageProps> = ({ users, dispatch }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authApi.login(email, password);
      
      if (response.success) {
        // Create a user object compatible with your frontend types
        const user: User = {
          id: response.user.id.toString(),
          name: `${response.user.firstName} ${response.user.lastName}`,
          email: response.user.email,
          phone: response.user.phone || '',
          role: response.user.role === 'admin' ? Role.ADMIN : Role.USER,
          subscribedToPromotions: false, // Default value
          paymentMethods: [], // Default empty array
          address: {
            street: response.user.address?.street || '',
            city: response.user.address?.city || '',
            state: response.user.address?.state || '',
            zipCode: response.user.address?.zipCode || '',
          }
        };
        
        dispatch({ type: 'LOGIN', payload: user });
      }
    } catch (error: any) {
      if (error.message === 'User not found') {
        // User doesn't exist, redirect to registration with email pre-filled
        dispatch({ 
          type: 'NAVIGATE_TO_REGISTER_WITH_EMAIL', 
          payload: { email: email, password: password }
        });
      } else {
        setError(error.message || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl animate-fade-in-up">
      <h2 className="text-3xl font-bold text-center mb-6">Login</h2>
      {error && <p className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">{error}</p>}
      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-gray-400">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
        <div>
          <label htmlFor="password"className="block text-gray-400">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'NAVIGATE', payload: View.FORGOT_PASSWORD })}
          className="w-full text-center text-red-600 hover:text-red-700 hover:underline text-sm font-medium"
        >
          Forgot your password?
        </button>
      </form>
      <p className="text-center mt-4 text-gray-400">
        Don't have an account?{' '}
        <button onClick={() => dispatch({ type: 'NAVIGATE', payload: View.REGISTER })} className="text-red-600 hover:underline">
          Register here
        </button>
      </p>
    </div>
  );
};

export default LoginPage;
