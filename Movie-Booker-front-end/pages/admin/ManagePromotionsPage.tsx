import React, { useState, useEffect } from 'react';
import { AppAction, View, Promotion } from '../../types';
import { promotionApi } from '../../services/api';

interface ManagePromotionsPageProps {
    promotions: Promotion[];
    dispatch: React.Dispatch<AppAction>;
}

const ManagePromotionsPage: React.FC<ManagePromotionsPageProps> = ({ promotions, dispatch }) => {
    const [formData, setFormData] = useState({ 
        code: '', 
        description: '', 
        discountPercentage: 0,
        validFrom: '',
        validTo: ''
    });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [apiPromotions, setApiPromotions] = useState<any[]>([]);
    const [sendingEmail, setSendingEmail] = useState(false);

    useEffect(() => {
        loadPromotions();
    }, []);

    const loadPromotions = async () => {
        try {
            const promotions = await promotionApi.getAllPromotions();
            setApiPromotions(promotions);
        } catch (err: any) {
            setError(err.message || 'Failed to load promotions');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            if (editingId) {
                // Update existing promotion
                const response = await promotionApi.updatePromotion(editingId, {
                    ...formData,
                    discountPercentage: formData.discountPercentage
                });
                
                if (response.success) {
                    setApiPromotions(apiPromotions.map(promo => 
                        promo.id.toString() === editingId ? response.promotion : promo
                    ));
                    setSuccess('Promotion updated successfully!');
                    setFormData({ code: '', description: '', discountPercentage: 0, validFrom: '', validTo: '' });
                    setEditingId(null);
                }
            } else {
                // Create new promotion
                const response = await promotionApi.createPromotion({
                    ...formData,
                    discountPercentage: formData.discountPercentage
                });
                
                if (response.success) {
                    setApiPromotions([...apiPromotions, response.promotion]);
                    setSuccess('Promotion created successfully!');
                    setFormData({ code: '', description: '', discountPercentage: 0, validFrom: '', validTo: '' });
                }
            }
        } catch (err: any) {
            setError(err.message || `Failed to ${editingId ? 'update' : 'create'} promotion`);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (promotion: any) => {
        setFormData({
            code: promotion.code,
            description: promotion.description,
            discountPercentage: promotion.discountPercentage,
            validFrom: promotion.validFrom,
            validTo: promotion.validTo
        });
        setEditingId(promotion.id.toString());
        setError(null);
        setSuccess(null);
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setFormData({ code: '', description: '', discountPercentage: 0, validFrom: '', validTo: '' });
        setEditingId(null);
        setError(null);
        setSuccess(null);
    };

    const handleDelete = async (promotionId: string) => {
        if (!confirm('Are you sure you want to delete this promotion?')) {
            return;
        }

        try {
            await promotionApi.deletePromotion(promotionId);
            setApiPromotions(apiPromotions.filter(promo => promo.id.toString() !== promotionId));
            setSuccess('Promotion deleted successfully!');
            
            // If we were editing this promotion, clear the form
            if (editingId === promotionId) {
                handleCancelEdit();
            }
        } catch (err: any) {
            setError(err.message || 'Failed to delete promotion');
        }
    };

    const handleSendPromotionEmail = async (promotion: any) => {
        if (!confirm(`Send promotion "${promotion.code}" to all subscribed users?`)) {
            return;
        }

        setSendingEmail(true);
        setError(null);
        setSuccess(null);

        try {
            await promotionApi.sendPromotionEmail(
                promotion.code,
                promotion.description,
                promotion.validTo || 'N/A'
            );
            setSuccess(`Promotion email sent successfully to all subscribed users!`);
        } catch (err: any) {
            setError(err.message || 'Failed to send promotion email');
        } finally {
            setSendingEmail(false);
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
                <h1 className="text-3xl font-bold">Manage Promotions</h1>
                <button onClick={loadPromotions} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                    Refresh
                </button>
            </div>

            <div className="bg-gray-900 p-6 rounded-lg mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-semibold">{editingId ? 'Edit Promotion' : 'Add New Promotion'}</h2>
                    {editingId && (
                        <button 
                            type="button"
                            onClick={handleCancelEdit}
                            className="text-gray-400 hover:text-gray-200"
                        >
                            Cancel Edit
                        </button>
                    )}
                </div>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <input 
                        type="text" 
                        placeholder="Code" 
                        value={formData.code} 
                        onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} 
                        className="p-2 bg-gray-800 rounded" 
                        required
                        disabled={loading}
                    />
                    <input 
                        type="text" 
                        placeholder="Description" 
                        value={formData.description} 
                        onChange={e => setFormData({...formData, description: e.target.value})} 
                        className="p-2 bg-gray-800 rounded" 
                        required
                        disabled={loading}
                    />
                    <input 
                        type="number" 
                        placeholder="Discount %" 
                        min="0" 
                        max="100"
                        value={formData.discountPercentage || ''} 
                        onChange={e => setFormData({...formData, discountPercentage: parseFloat(e.target.value) || 0})} 
                        className="p-2 bg-gray-800 rounded" 
                        required
                        disabled={loading}
                    />
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">Available From <span className="text-red-500">*</span></label>
                        <input 
                            type="date" 
                            placeholder="Valid From" 
                            value={formData.validFrom} 
                            onChange={e => setFormData({...formData, validFrom: e.target.value})} 
                            className="w-full p-2 bg-gray-800 rounded" 
                            required
                            disabled={loading}
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">Expires On <span className="text-red-500">*</span></label>
                        <input 
                            type="date" 
                            placeholder="Valid To" 
                            value={formData.validTo} 
                            onChange={e => setFormData({...formData, validTo: e.target.value})} 
                            className="w-full p-2 bg-gray-800 rounded" 
                            required
                            disabled={loading}
                        />
                    </div>
                    <div className="md:col-span-2 lg:col-span-5">
                        <button 
                            type="submit" 
                            className="bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg"
                            disabled={loading}
                        >
                            {loading ? (editingId ? 'Updating...' : 'Adding...') : (editingId ? 'Update Promotion' : 'Add Promotion')}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-gray-900 p-4 rounded-lg">
                <h2 className="text-xl font-semibold mb-4">Current Promotions</h2>
                {apiPromotions.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">No promotions found</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-700">
                                    <th className="p-2">Code</th>
                                    <th className="p-2">Description</th>
                                    <th className="p-2">Discount</th>
                                    <th className="p-2">Valid From</th>
                                    <th className="p-2">Valid To</th>
                                    <th className="p-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {apiPromotions.map(promo => (
                                    <tr key={promo.id} className="border-b border-gray-700 hover:bg-gray-800/50">
                                        <td className="p-2 font-bold">{promo.code}</td>
                                        <td className="p-2">{promo.description}</td>
                                        <td className="p-2">{promo.discountPercentage}%</td>
                                        <td className="p-2">{promo.validFrom || 'N/A'}</td>
                                        <td className="p-2">{promo.validTo || 'N/A'}</td>
                                        <td className="p-2">
                                            <div className="flex gap-2 flex-wrap">
                                                <button 
                                                    onClick={() => handleEdit(promo)} 
                                                    className="text-green-400 hover:underline text-sm"
                                                    disabled={loading}
                                                >
                                                    Edit
                                                </button>
                                                <button 
                                                    onClick={() => handleSendPromotionEmail(promo)} 
                                                    className="text-blue-400 hover:underline text-sm"
                                                    disabled={sendingEmail}
                                                >
                                                    {sendingEmail ? 'Sending...' : 'Send Email'}
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(promo.id.toString())} 
                                                    className="text-red-400 hover:underline text-sm"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManagePromotionsPage;
