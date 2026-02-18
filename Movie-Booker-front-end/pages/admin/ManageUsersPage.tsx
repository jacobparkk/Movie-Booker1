import React, { useState, useEffect } from 'react';
import { AppAction, View, User, Role } from '../../types';
import { authApi } from '../../services/api';

interface ManageUsersPageProps {
    users: User[];
    dispatch: React.Dispatch<AppAction>;
}

const ManageUsersPage: React.FC<ManageUsersPageProps> = ({ users, dispatch }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [apiUsers, setApiUsers] = useState<any[]>([]);
    const [editingUser, setEditingUser] = useState<any | null>(null);
    const [editFormData, setEditFormData] = useState({
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        role: 'customer',
        accountStatus: 'active'
    });

    // Load users from API
    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const response = await authApi.getAllUsers();
            if (response.success) {
                setApiUsers(response.users);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm('Are you sure you want to delete this user?')) {
            return;
        }

        try {
            await authApi.deleteUser(userId);
            setApiUsers(apiUsers.filter(user => user.id !== parseInt(userId)));
        } catch (err: any) {
            setError(err.message || 'Failed to delete user');
        }
    };

    const handleToggleStatus = async (user: any) => {
        try {
            const newStatus = user.accountStatus === 'active' ? 'suspended' : 'active';
            const response = await authApi.updateUser(user.id.toString(), {
                ...user,
                accountStatus: newStatus
            });
            
            if (response.success) {
                setApiUsers(apiUsers.map(u => 
                    u.id === user.id ? { ...u, accountStatus: newStatus } : u
                ));
            }
        } catch (err: any) {
            setError(err.message || 'Failed to update user status');
        }
    };

    const handleEditUser = (user: any) => {
        setEditingUser(user);
        setEditFormData({
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            accountStatus: user.accountStatus
        });
        setError(null);
        setSuccess(null);
        // Scroll to top where form will be
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingUser(null);
        setEditFormData({
            username: '',
            email: '',
            firstName: '',
            lastName: '',
            role: 'customer',
            accountStatus: 'active'
        });
        setError(null);
        setSuccess(null);
    };

    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingUser) return;

        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await authApi.updateUser(editingUser.id.toString(), editFormData);
            
            if (response.success) {
                setApiUsers(apiUsers.map(u => 
                    u.id === editingUser.id ? { ...u, ...editFormData } : u
                ));
                setSuccess(`User ${editFormData.username} has been updated successfully`);
                handleCancelEdit();
                
                // Auto-hide success message after 3 seconds
                setTimeout(() => setSuccess(null), 3000);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to update user');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in-up">
            <button onClick={() => dispatch({type: 'NAVIGATE', payload: View.ADMIN_DASHBOARD})} className="mb-6 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition">&larr; Back to Dashboard</button>
            
            {error && (
                <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">
                    {error}
                    <button onClick={() => setError(null)} className="ml-2 text-red-300 hover:text-red-100">×</button>
                </div>
            )}

            {success && (
                <div className="bg-green-500/20 text-green-400 p-3 rounded-lg mb-4">
                    {success}
                    <button onClick={() => setSuccess(null)} className="ml-2 text-green-300 hover:text-green-100">×</button>
                </div>
            )}

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Manage Users</h1>
                <button onClick={loadUsers} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                    Refresh
                </button>
            </div>

            {/* Edit User Form */}
            {editingUser && (
                <div className="bg-gray-900 p-6 rounded-lg mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-semibold">Edit User: {editingUser.username}</h2>
                        <button 
                            type="button"
                            onClick={handleCancelEdit}
                            className="text-gray-400 hover:text-gray-200"
                        >
                            Cancel Edit
                        </button>
                    </div>
                    <form onSubmit={handleUpdateUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">Username <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={editFormData.username} 
                                onChange={e => setEditFormData({...editFormData, username: e.target.value})} 
                                className="w-full p-2 bg-gray-800 rounded" 
                                required
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">Email <span className="text-red-500">*</span></label>
                            <input 
                                type="email" 
                                value={editFormData.email} 
                                onChange={e => setEditFormData({...editFormData, email: e.target.value})} 
                                className="w-full p-2 bg-gray-800 rounded" 
                                required
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">First Name <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={editFormData.firstName} 
                                onChange={e => setEditFormData({...editFormData, firstName: e.target.value})} 
                                className="w-full p-2 bg-gray-800 rounded" 
                                required
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">Last Name <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={editFormData.lastName} 
                                onChange={e => setEditFormData({...editFormData, lastName: e.target.value})} 
                                className="w-full p-2 bg-gray-800 rounded" 
                                required
                                disabled={loading}
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">Role <span className="text-red-500">*</span></label>
                            <select 
                                value={editFormData.role} 
                                onChange={e => setEditFormData({...editFormData, role: e.target.value})} 
                                className="w-full p-2 bg-gray-800 rounded"
                                disabled={loading}
                            >
                                <option value="customer">Customer</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">Account Status <span className="text-red-500">*</span></label>
                            <select 
                                value={editFormData.accountStatus} 
                                onChange={e => setEditFormData({...editFormData, accountStatus: e.target.value})} 
                                className="w-full p-2 bg-gray-800 rounded"
                                disabled={loading}
                            >
                                <option value="active">Active</option>
                                <option value="suspended">Suspended</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <button 
                                type="submit" 
                                className="bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg"
                                disabled={loading}
                            >
                                {loading ? 'Updating...' : 'Update User'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <div className="text-center py-8">Loading users...</div>
            ) : (
                <div className="bg-gray-900 p-4 rounded-lg overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-700">
                                <th className="p-2">ID</th>
                                <th className="p-2">Username</th>
                                <th className="p-2">Name</th>
                                <th className="p-2">Email</th>
                                <th className="p-2">Role</th>
                                <th className="p-2">Status</th>
                                <th className="p-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {apiUsers.map(user => (
                                <tr key={user.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                    <td className="p-2">{user.id}</td>
                                    <td className="p-2">{user.username}</td>
                                    <td className="p-2">{user.firstName} {user.lastName}</td>
                                    <td className="p-2">{user.email}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            user.role === 'admin' ? 'bg-red-900 text-red-200' : 'bg-blue-900 text-blue-200'
                                        }`}>
                                            {user.role.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 rounded text-xs ${
                                            user.accountStatus === 'active' ? 'bg-green-900 text-green-200' : 'bg-yellow-900 text-yellow-200'
                                        }`}>
                                            {user.accountStatus}
                                        </span>
                                    </td>
                                    <td className="p-2">
                                        <div className="flex gap-2 flex-wrap">
                                            <button 
                                                onClick={() => handleEditUser(user)}
                                                className="text-green-400 hover:underline text-sm"
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                onClick={() => handleToggleStatus(user)}
                                                className="text-yellow-400 hover:underline text-sm"
                                            >
                                                {user.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                                            </button>
                                            {user.role !== 'admin' && (
                                                <button 
                                                    onClick={() => handleDeleteUser(user.id.toString())}
                                                    className="text-red-400 hover:underline text-sm"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {apiUsers.length === 0 && !loading && (
                        <div className="text-center py-8 text-gray-400">No users found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ManageUsersPage;
