import React from 'react';
import { AppAction, View } from '../../types';

interface AdminDashboardPageProps {
    dispatch: React.Dispatch<AppAction>;
}

const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ dispatch }) => {
    const navigateTo = (view: View) => dispatch({ type: 'NAVIGATE', payload: view });

    return (
        <div className="animate-fade-in-up">
            <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <button onClick={() => navigateTo(View.ADMIN_MOVIES)} className="p-6 bg-gray-900 rounded-lg text-center hover:bg-gray-800 transition">
                    <h2 className="text-2xl font-semibold">Manage Movies</h2>
                    <p className="text-gray-400">Add, edit, or delete movies and showtimes.</p>
                </button>
                <button onClick={() => navigateTo(View.ADMIN_USERS)} className="p-6 bg-gray-900 rounded-lg text-center hover:bg-gray-800 transition">
                    <h2 className="text-2xl font-semibold">Manage Users</h2>
                    <p className="text-gray-400">View and manage user accounts.</p>
                </button>
                <button onClick={() => navigateTo(View.ADMIN_PROMOTIONS)} className="p-6 bg-gray-900 rounded-lg text-center hover:bg-gray-800 transition">
                    <h2 className="text-2xl font-semibold">Manage Promotions</h2>
                    <p className="text-gray-400">Create and manage promotional codes.</p>
                </button>
                <button onClick={() => navigateTo(View.ADMIN_PRICING)} className="p-6 bg-gray-900 rounded-lg text-center hover:bg-gray-800 transition">
                    <h2 className="text-2xl font-semibold">Manage Pricing</h2>
                    <p className="text-gray-400">Update ticket prices and fees.</p>
                </button>
            </div>
        </div>
    );
};

export default AdminDashboardPage;
