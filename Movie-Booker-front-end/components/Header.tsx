
import React from 'react';
import { User, AppAction, View, Role } from '../types';

interface HeaderProps {
  currentUser: User | null;
  searchTerm: string;
  dispatch: React.Dispatch<AppAction>;
}

const Header: React.FC<HeaderProps> = ({ currentUser, searchTerm, dispatch }) => {
  return (
    <header className="bg-black/80 backdrop-blur-sm sticky top-0 z-50 shadow-lg shadow-black/50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div 
            className="text-3xl font-bold text-white cursor-pointer"
            onClick={() => dispatch({ type: 'NAVIGATE', payload: View.HOME })}
          >
            <span className="text-red-600">CineBook</span> Pro
          </div>
          
          <div className="flex-grow max-w-xl mx-8">
             <input
                type="text"
                placeholder="Search for a movie..."
                value={searchTerm}
                onChange={(e) => {
                    dispatch({ type: 'SET_SEARCH_TERM', payload: e.target.value });
                    if(e.target.value) {
                       dispatch({ type: 'NAVIGATE', payload: View.HOME });
                    }
                }}
                className="w-full p-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 transition duration-300"
            />
          </div>

          <nav className="flex items-center space-x-6">
            {currentUser ? (
              <>
                {currentUser.role === Role.ADMIN && (
                  <button
                    onClick={() => dispatch({ type: 'NAVIGATE', payload: View.ADMIN_DASHBOARD })}
                    className="text-gray-400 hover:text-white transition duration-300 font-medium"
                  >
                    Admin Dashboard
                  </button>
                )}
                <span className="text-gray-300 font-medium">Welcome, {currentUser.name}</span>
                <button
                    onClick={() => dispatch({ type: 'NAVIGATE', payload: View.MY_BOOKINGS })}
                    className="text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-lg transition duration-300 font-medium"
                  >
                    My Bookings
                  </button>
                <button
                    onClick={() => dispatch({ type: 'NAVIGATE', payload: View.EDIT_PROFILE })}
                    className="text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-lg transition duration-300 font-medium"
                  >
                    Profile
                  </button>
                <button
                  onClick={() => dispatch({ type: 'LOGOUT' })}
                  className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => dispatch({ type: 'NAVIGATE', payload: View.LOGIN })}
                className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
              >
                Login
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
