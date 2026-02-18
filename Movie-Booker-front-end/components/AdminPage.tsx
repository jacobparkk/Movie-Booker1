
import React, { useState } from 'react';
import { AppAction, View, Movie, User, Promotion, MPAA_RATING } from '../types';

export const AdminDashboard: React.FC<{ dispatch: React.Dispatch<AppAction> }> = ({ dispatch }) => {
    const navigateTo = (view: View) => dispatch({ type: 'NAVIGATE', payload: view });

    return (
        <div>
            <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            </div>
        </div>
    );
};

export const ManageMovies: React.FC<{ movies: Movie[], dispatch: React.Dispatch<AppAction> }> = ({ movies, dispatch }) => {
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
    const [formData, setFormData] = useState<Partial<Movie>>({});

    const handleEdit = (movie: Movie) => {
        setEditingMovie(movie);
        setFormData(movie);
        setIsFormVisible(true);
    };

    const handleAddNew = () => {
        setEditingMovie(null);
        setFormData({ title: '', category: [], cast: [], director: '', producer: '', synopsis: '', posterUrl: 'https://picsum.photos/seed/newmovie/400/600', trailerUrl: '', rating: MPAA_RATING.G, durationMinutes: 120, releaseDate: new Date().toISOString().split('T')[0], showtimes: [] });
        setIsFormVisible(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingMovie) {
            dispatch({ type: 'UPDATE_MOVIE', payload: { ...editingMovie, ...formData } as Movie });
        } else {
            const newMovie: Movie = {
                id: `m${Date.now()}`,
                ...formData
            } as Movie;
            dispatch({ type: 'ADD_MOVIE', payload: newMovie });
        }
        setIsFormVisible(false);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Manage Movies</h1>
                <button onClick={handleAddNew} className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg">Add New Movie</button>
            </div>

            {isFormVisible && (
                <div className="bg-gray-900 p-6 rounded-lg mb-6">
                    <h2 className="text-2xl font-semibold mb-4">{editingMovie ? 'Edit Movie' : 'Add Movie'}</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Title" value={formData.title || ''} onChange={e => setFormData({...formData, title: e.target.value})} className="p-2 bg-gray-800 rounded" required/>
                        <input type="text" placeholder="Director" value={formData.director || ''} onChange={e => setFormData({...formData, director: e.target.value})} className="p-2 bg-gray-800 rounded"/>
                        <input type="text" placeholder="Poster URL" value={formData.posterUrl || ''} onChange={e => setFormData({...formData, posterUrl: e.target.value})} className="p-2 bg-gray-800 rounded"/>
                        <input type="text" placeholder="Trailer Embed URL" value={formData.trailerUrl || ''} onChange={e => setFormData({...formData, trailerUrl: e.target.value})} className="p-2 bg-gray-800 rounded"/>
                        <input type="number" placeholder="Duration (mins)" value={formData.durationMinutes || ''} onChange={e => setFormData({...formData, durationMinutes: parseInt(e.target.value)})} className="p-2 bg-gray-800 rounded"/>
                        <input type="date" placeholder="Release Date" value={formData.releaseDate || ''} onChange={e => setFormData({...formData, releaseDate: e.target.value})} className="p-2 bg-gray-800 rounded"/>
                        <select value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value as MPAA_RATING})} className="p-2 bg-gray-800 rounded">
                            {Object.values(MPAA_RATING).map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <textarea placeholder="Synopsis" value={formData.synopsis || ''} onChange={e => setFormData({...formData, synopsis: e.target.value})} className="p-2 bg-gray-800 rounded md:col-span-2"/>
                        <div className="md:col-span-2 flex justify-end gap-4">
                            <button type="button" onClick={() => setIsFormVisible(false)} className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg">Cancel</button>
                            <button type="submit" className="bg-red-700 hover:bg-red-800 text-white py-2 px-4 rounded-lg">Save</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-gray-900 p-4 rounded-lg overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-gray-700"><th className="p-2">Title</th><th className="p-2">Release Date</th><th className="p-2">Actions</th></tr></thead>
                    <tbody>
                        {movies.map(movie => (
                            <tr key={movie.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                <td className="p-2">{movie.title}</td><td className="p-2">{movie.releaseDate}</td>
                                <td className="p-2 flex gap-2">
                                    <button onClick={() => handleEdit(movie)} className="text-blue-400 hover:underline text-sm">Edit</button>
                                    <button onClick={() => dispatch({type: 'DELETE_MOVIE', payload: movie.id})} className="text-red-400 hover:underline text-sm">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export const ManageUsers: React.FC<{ users: User[], dispatch: React.Dispatch<AppAction> }> = ({ users, dispatch }) => {
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Manage Users</h1>
            <div className="bg-gray-900 p-4 rounded-lg overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-gray-700"><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Role</th><th className="p-2">Actions</th></tr></thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                <td className="p-2">{user.name}</td><td className="p-2">{user.email}</td><td className="p-2">{user.role}</td>
                                <td className="p-2"><button className="text-yellow-400 hover:underline text-sm">Suspend</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export const ManagePromotions: React.FC<{ promotions: Promotion[], dispatch: React.Dispatch<AppAction> }> = ({ promotions, dispatch }) => {
    const [formData, setFormData] = useState({ code: '', description: '', discountPercentage: 0 });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newPromo: Promotion = { id: `p${Date.now()}`, ...formData };
        dispatch({ type: 'ADD_PROMOTION', payload: newPromo });
        setFormData({ code: '', description: '', discountPercentage: 0 });
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Manage Promotions</h1>
            <div className="bg-gray-900 p-6 rounded-lg mb-6">
                <h2 className="text-2xl font-semibold mb-4">Add New Promotion</h2>
                <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
                    <input type="text" placeholder="Code" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} className="p-2 bg-gray-800 rounded" required/>
                    <input type="text" placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="p-2 bg-gray-800 rounded flex-grow" required/>
                    <input type="number" placeholder="Discount %" value={formData.discountPercentage || ''} onChange={e => setFormData({...formData, discountPercentage: parseInt(e.target.value)})} className="p-2 bg-gray-800 rounded w-32" required/>
                    <button type="submit" className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg">Add</button>
                </form>
            </div>
            <div className="bg-gray-900 p-4 rounded-lg">
                <h2 className="text-xl font-semibold mb-2">Current Promotions</h2>
                <ul>
                    {promotions.map(promo => (
                        <li key={promo.id} className="flex justify-between items-center p-2 border-b border-gray-700">
                            <div><strong>{promo.code}</strong>: {promo.description} ({promo.discountPercentage}%)</div>
                            <button onClick={() => dispatch({type: 'DELETE_PROMOTION', payload: promo.id})} className="text-red-400 hover:underline text-sm">Delete</button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};