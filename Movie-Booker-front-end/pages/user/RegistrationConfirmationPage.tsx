import React, { useState } from 'react';
import { AppAction, View, User, Role } from '../../types';
import { authApi } from '../../services/api';

interface RegistrationConfirmationPageProps {
    dispatch: React.Dispatch<AppAction>;
    credentials?: { email: string; password: string };
}

const RegistrationConfirmationPage: React.FC<RegistrationConfirmationPageProps> = ({ dispatch, credentials }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAutoLogin = async () => {
        if (!credentials) {
            // Fallback to login page if credentials not available
            dispatch({ type: 'NAVIGATE', payload: View.LOGIN });
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await authApi.login(credentials.email, credentials.password);
            
            if (response.success && response.user) {
                // Create a user object compatible with your frontend types
                // Backend returns: id, username, email, firstName, lastName, role, accountStatus, createdAt, phone, address
                const user: User = {
                    id: response.user.id.toString(),
                    name: `${response.user.firstName} ${response.user.lastName}`,
                    email: response.user.email,
                    phone: response.user.phone || '',
                    role: response.user.role === 'admin' ? Role.ADMIN : Role.USER,
                    subscribedToPromotions: false, // Not returned by backend
                    paymentMethods: [],
                    address: {
                        street: response.user.address?.street || '',
                        city: response.user.address?.city || '',
                        state: response.user.address?.state || '',
                        zipCode: response.user.address?.zipCode || '',
                    }
                };
                
                // Dispatch login action with transformed user data
                dispatch({ type: 'LOGIN', payload: user });
            } else {
                setError('Login failed. Please try logging in manually.');
            }
        } catch (error: any) {
            console.error('Auto-login error:', error);
            setError('Unable to log in automatically. Please try logging in manually.');
            // Give user option to go to login page
            setTimeout(() => {
                dispatch({ type: 'NAVIGATE', payload: View.LOGIN });
            }, 3000);
        } finally {
            setLoading(false);
        }
    };

    const handleNavigateToHome = () => {
        dispatch({ type: 'NAVIGATE', payload: View.HOME });
    };

    return (
        <div className="max-w-2xl mx-auto mt-10 bg-gray-900 p-10 rounded-lg shadow-xl animate-fade-in-up text-center">
            <div className="mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-green-500 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </div>
            <h2 className="text-4xl font-bold text-green-500 mb-4">Success!</h2>
            <p className="text-xl text-gray-300 mb-4">
                Your account has been created successfully! 🎉
            </p>
            <p className="text-gray-400 mb-2">
                A confirmation email has been sent to your email address.
            </p>
            <p className="text-gray-400 mb-8">
                Please check your inbox to verify your account and complete the registration process.
            </p>
            {error && (
                <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">
                    {error}
                </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                    onClick={handleAutoLogin}
                    disabled={loading || !credentials}
                    className="bg-red-700 hover:bg-red-800 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg transition duration-300 transform hover:scale-105"
                >
                    {loading ? 'Logging in...' : 'Continue'}
                </button>
                <button
                    onClick={handleNavigateToHome}
                    disabled={loading}
                    className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg transition duration-300"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
};

export default RegistrationConfirmationPage;