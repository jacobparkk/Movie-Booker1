import React, { useState, useEffect, useRef } from 'react';
import { AppAction, View, User } from '../../types';
import { authApi } from '../../services/api';

interface EditProfilePageProps {
  user: User;
  dispatch: React.Dispatch<AppAction>;
}

const EditProfilePage: React.FC<EditProfilePageProps> = ({ user, dispatch }) => {
    const [activeTab, setActiveTab] = useState<'personal' | 'password' | 'payment'>('personal');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingPaymentCard, setLoadingPaymentCard] = useState(false);
    const [savedPaymentCards, setSavedPaymentCards] = useState<any[]>([]);
    const [editingCardId, setEditingCardId] = useState<string | null>(null);
    const [showAddCardForm, setShowAddCardForm] = useState(false);
    
    // Personal information - Initialize empty, will be populated by useEffect
    const [firstName, setFirstName] = useState(user.name.split(' ')[0] || '');
    const [lastName, setLastName] = useState(user.name.split(' ').slice(1).join(' ') || '');
    const [phone, setPhone] = useState('');
    const [subscribedToPromotions, setSubscribedToPromotions] = useState(user.subscribedToPromotions);
    
    // Address - Initialize empty, will be populated by useEffect
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zipCode, setZipCode] = useState('');
    
    // Password change
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    
    // Payment card
    const [cardNumber, setCardNumber] = useState('');
    const cardNumberRef = useRef('');
    const [cardHolderName, setCardHolderName] = useState('');
    const [expirationDate, setExpirationDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [cardType, setCardType] = useState('');
    
    // Billing address (per card)
    const [billingStreet, setBillingStreet] = useState('');
    const [billingCity, setBillingCity] = useState('');
    const [billingState, setBillingState] = useState('');
    const [billingZipCode, setBillingZipCode] = useState('');

    // Fetch user profile data when component mounts to get latest phone and address
    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const response = await fetch(`http://localhost:8080/api/v1/auth/profile/${user.id}`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.success && data.user) {
                        // Format phone number for display
                        const rawPhone = data.user.phone || '';
                        const formattedPhone = formatPhoneNumber(rawPhone);
                        
                        // Update form fields with fetched data, leave empty if null
                        setPhone(formattedPhone);
                        setStreet(data.user.address?.street || '');
                        setCity(data.user.address?.city || '');
                        setState(data.user.address?.state || '');
                        setZipCode(data.user.address?.zipCode || '');
                        
                        // Set promotion preference
                        setSubscribedToPromotions(data.user.receivePromotions === 'opt_in');
                    }
                }
            } catch (err) {
                console.error('Failed to fetch user profile:', err);
            }
        };

        if (user.id) {
            fetchUserProfile();
        }
    }, [user.id]);

    // Format phone number as (XXX) XXX-XXXX
    const formatPhoneNumber = (value: string) => {
        // Remove all non-digit characters
        const phoneNumber = value.replace(/\D/g, '');
        
        // Format as (XXX) XXX-XXXX
        if (phoneNumber.length <= 3) {
            return phoneNumber;
        } else if (phoneNumber.length <= 6) {
            return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
        } else {
            return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
        }
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const target = e.target;
        const value = target.value;
        
        // Save cursor position before formatting
        const cursorPosition = target.selectionStart || 0;
        const oldValue = phone;

        // Count digits before cursor in old value
        const digitsBeforeCursor = oldValue.slice(0, cursorPosition).replace(/\D/g, '').length;

        // Format the phone number for display
        const formattedPhone = formatPhoneNumber(value);
        setPhone(formattedPhone);

        // Restore cursor position after formatting
        setTimeout(() => {
            if (target) {
                // Find the position after the same number of digits in the new formatted value
                let digitCount = 0;
                let newCursorPos = 0;
                
                for (let i = 0; i < formattedPhone.length; i++) {
                    if (/\d/.test(formattedPhone[i])) {
                        digitCount++;
                        if (digitCount === digitsBeforeCursor) {
                            newCursorPos = i + 1;
                            break;
                        }
                    }
                }
                
                // If we're at the end or haven't found enough digits, place at end
                if (digitCount < digitsBeforeCursor) {
                    newCursorPos = formattedPhone.length;
                }
                
                target.setSelectionRange(newCursorPos, newCursorPos);
            }
        }, 0);
    };

    // Format card number as XXXX XXXX XXXX XXXX
    const formatCardNumber = (value: string) => {
        // Remove all non-digit characters
        const cardNumber = value.replace(/\D/g, '').slice(0, 16); // Limit to 16 digits
        
        // Add space every 4 digits
        const formatted = cardNumber.match(/.{1,4}/g);
        return formatted ? formatted.join(' ') : cardNumber;
    };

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

    const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const target = e.target;
        const inputValue = target.value;
        
        // Save cursor position in the input as it is now (potentially with partial formatting)
        const cursorPosition = target.selectionStart || 0;
        
        // Count how many digits are before the cursor in the current input value
        const digitsBeforeCursor = inputValue.slice(0, cursorPosition).replace(/\D/g, '').length;
        
        // Format the card number for display
        const formattedCard = formatCardNumber(inputValue);
        setCardNumber(formattedCard);
        cardNumberRef.current = formattedCard; // Update ref synchronously
        
        // Restore cursor position after formatting
        setTimeout(() => {
            if (target) {
                // Find the position in the formatted string where we have the same number of digits
                let digitCount = 0;
                let newCursorPos = 0;
                for (let i = 0; i < formattedCard.length; i++) {
                    if (/\d/.test(formattedCard[i])) {
                        digitCount++;
                    }
                    if (digitCount === digitsBeforeCursor) {
                        newCursorPos = i + 1; // Position after this digit
                        break;
                    }
                }
                if (digitCount < digitsBeforeCursor) {
                    newCursorPos = formattedCard.length;
                }
                target.setSelectionRange(newCursorPos, newCursorPos);
            }
        }, 0);
    };

    // Fetch payment cards data when component mounts or payment tab is opened
    useEffect(() => {
        const fetchPaymentCards = async () => {
            if (activeTab === 'payment' && user.id) {
                setLoadingPaymentCard(true);
                try {
                    const response = await authApi.getAllPaymentCards(user.id);
                    setSavedPaymentCards(response || []);
                } catch (err) {
                    console.error('Failed to fetch payment cards:', err);
                    setSavedPaymentCards([]);
                } finally {
                    setLoadingPaymentCard(false);
                }
            }
        };

        fetchPaymentCards();
    }, [activeTab, user.id]);

    const handlePersonalSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        
        if (!firstName || !lastName) {
            setError('First name and last name are required');
            setLoading(false);
            return;
        }
        
        try {
            // Fetch current user data to compare
            const currentUserResponse = await fetch(`http://localhost:8080/api/v1/auth/profile/${user.id}`);
            if (!currentUserResponse.ok) {
                throw new Error('Failed to fetch current user data');
            }
            const currentData = await currentUserResponse.json();
            const currentUser = currentData.user;
            
            // Remove formatting from phone number before sending to database
            const cleanPhone = phone.replace(/\D/g, '');
            
            // Build update object with only changed fields
            const updates: any = {};
            
            if (firstName !== currentUser.firstName) {
                updates.firstName = firstName;
            }
            if (lastName !== currentUser.lastName) {
                updates.lastName = lastName;
            }
            if (cleanPhone !== (currentUser.phone || '')) {
                updates.phone = cleanPhone || null;
            }
            if (street !== (currentUser.address?.street || '')) {
                updates.street = street || null;
            }
            if (city !== (currentUser.address?.city || '')) {
                updates.city = city || null;
            }
            if (state !== (currentUser.address?.state || '')) {
                updates.state = state || null;
            }
            if (zipCode !== (currentUser.address?.zipCode || '')) {
                updates.zipCode = zipCode || null;
            }
            
            // Check if promotion preference changed
            const currentPromoPref = currentUser.receivePromotions === 'opt_in';
            if (subscribedToPromotions !== currentPromoPref) {
                updates.receivePromotions = subscribedToPromotions ? 'opt_in' : 'opt_out';
            }
            
            // Only make API call if there are actual changes
            if (Object.keys(updates).length === 0) {
                setSuccess('No changes to save');
                setLoading(false);
                return;
            }
            
            // Call backend API to update profile
            const response = await authApi.updateProfile(user.id, updates);

            if (response.success) {
                // Update local state with the returned user data
                const updatedUser = {
                    ...user,
                    name: `${response.user.firstName} ${response.user.lastName}`,
                    firstName: response.user.firstName,
                    lastName: response.user.lastName,
                    phone: response.user.phone || '',
                    address: {
                        street: response.user.address?.street || '',
                        city: response.user.address?.city || '',
                        state: response.user.address?.state || '',
                        zipCode: response.user.address?.zipCode || '',
                    },
                    subscribedToPromotions: response.user.receivePromotions === 'opt_in'
                };
                
                dispatch({ type: 'UPDATE_USER', payload: updatedUser });
                setSuccess('Personal information updated successfully!');
            } else {
                setError(response.message || 'Failed to update profile');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        
        if (!currentPassword) {
            setError('Please enter your current password');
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
            setError('New passwords do not match');
            setLoading(false);
            return;
        }
        
        try {
            // First verify current password by attempting login
            await authApi.login(user.email, currentPassword);
            
            // If login succeeds, update the password
            const response = await authApi.updateProfile(user.id, {
                firstName: user.name.split(' ')[0],
                lastName: user.name.split(' ').slice(1).join(' ') || user.name.split(' ')[0],
                password: newPassword,
            });

            if (response.success) {
                setSuccess('Password updated successfully!');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setShowPasswordForm(false);
            } else {
                setError(response.message || 'Failed to update password');
            }
        } catch (err: any) {
            if (err.message.includes('Invalid password') || err.message.includes('Login failed')) {
                setError('Current password is incorrect');
            } else {
                setError(err.message || 'Failed to update password');
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        
        if (!cardNumber || !cardHolderName || !expirationDate || !cardType || !cvv) {
            setError('Please fill in all required card fields');
            setLoading(false);
            return;
        }

        try {
            // Convert MM/YY to YYYY-MM-DD format for backend
            const [month, year] = expirationDate.split('/');
            const fullYear = `20${year}`;
            const formattedDate = `${fullYear}-${month.padStart(2, '0')}-01`;

            const cardData = {
                cardType,
                cardNumber: cardNumber.replace(/\s/g, ''), // Remove spaces
                cardHolderName,
                expiryDate: formattedDate,
                cvv,
                billingStreet: billingStreet || null,
                billingCity: billingCity || null,
                billingState: billingState || null,
                billingZipCode: billingZipCode || null,
            };

            if (editingCardId) {
                // Update existing card
                await authApi.updateSpecificPaymentCard(user.id, editingCardId, cardData);
                setSuccess('Payment card updated successfully!');
            } else {
                // Add new card
                await authApi.addPaymentCard(user.id, cardData);
                setSuccess('Payment card added successfully!');
            }

            // Refresh payment cards data
            const updatedCards = await authApi.getAllPaymentCards(user.id);
            setSavedPaymentCards(updatedCards || []);

            // Reset form
            setCardNumber('');
            cardNumberRef.current = '';
            setCardHolderName('');
            setExpirationDate('');
            setCvv('');
            setCardType('');
            setBillingStreet('');
            setBillingCity('');
            setBillingState('');
            setBillingZipCode('');
            setEditingCardId(null);
            setShowAddCardForm(false);
        } catch (err: any) {
            setError(err.message || 'Failed to save payment card');
        } finally {
            setLoading(false);
        }
    };

    const editPaymentCard = (card: any) => {
        setCardType(card.cardType);
        setCardNumber(card.cardNumberFull); // Use full number for editing
        cardNumberRef.current = card.cardNumberFull;
        setCardHolderName(card.cardHolderName);
        
        // Convert YYYY-MM-DD to MM/YY
        const dateStr = card.expiryDate;
        const [year, month] = dateStr.split('-');
        setExpirationDate(`${month}/${year.slice(-2)}`);
        
        setCvv(card.cvv);
        
        // Populate billing address fields
        setBillingStreet(card.billingStreet || '');
        setBillingCity(card.billingCity || '');
        setBillingState(card.billingState || '');
        setBillingZipCode(card.billingZipCode || '');
        
        setEditingCardId(card.id);
        setShowAddCardForm(true);
    };

    const removePaymentMethod = async (id: string) => {
        if (!confirm('Are you sure you want to remove this payment card?')) {
            return;
        }

        setError('');
        setSuccess('');
        
        try {
            await authApi.deletePaymentCard(user.id, id);
            
            // Refresh payment cards data
            const updatedCards = await authApi.getAllPaymentCards(user.id);
            setSavedPaymentCards(updatedCards || []);
            
            setSuccess('Payment card removed successfully!');
        } catch (err: any) {
            setError(err.message || 'Failed to remove payment card');
        }
    };

    const cancelCardEdit = () => {
        setCardNumber('');
        cardNumberRef.current = '';
        setCardHolderName('');
        setExpirationDate('');
        setCvv('');
        setCardType('');
        setBillingStreet('');
        setBillingCity('');
        setBillingState('');
        setBillingZipCode('');
        setEditingCardId(null);
        setShowAddCardForm(false);
        setError('');
    };

    return (
        <div className="max-w-4xl mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Edit Profile</h2>
                <button 
                    onClick={() => dispatch({ type: 'NAVIGATE', payload: View.HOME })}
                    className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                    ← Back
                </button>
            </div>
            
            {error && <p className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">{error}</p>}
            {success && <p className="bg-green-500/20 text-green-400 p-3 rounded-lg mb-4">{success}</p>}
            
            {/* Tabs */}
            <div className="flex border-b border-gray-700 mb-6">
                <button
                    onClick={() => { setActiveTab('personal'); setError(''); setSuccess(''); }}
                    className={`px-6 py-3 font-semibold ${activeTab === 'personal' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-400'}`}
                >
                    Personal Information
                </button>
                <button
                    onClick={() => { setActiveTab('password'); setError(''); setSuccess(''); }}
                    className={`px-6 py-3 font-semibold ${activeTab === 'password' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-400'}`}
                >
                    Change Password
                </button>
                <button
                    onClick={() => { setActiveTab('payment'); setError(''); setSuccess(''); }}
                    className={`px-6 py-3 font-semibold ${activeTab === 'payment' ? 'border-b-2 border-red-600 text-red-600' : 'text-gray-400'}`}
                >
                    Payment Methods
                </button>
            </div>

            {/* Personal Information Tab */}
            {activeTab === 'personal' && (
                <form onSubmit={handlePersonalSubmit} className="space-y-6">
                    <div className="bg-gray-800/50 p-6 rounded-lg">
                        <h3 className="text-xl font-semibold mb-4">Personal Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-400 mb-2">First Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    required
                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-400 mb-2">Last Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    required
                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                />
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="block text-gray-400 mb-2">Email (cannot be changed)</label>
                            <input
                                type="email"
                                value={user.email}
                                disabled
                                className="w-full p-3 bg-black text-gray-500 rounded-lg cursor-not-allowed"
                            />
                        </div>
                        <div className="mt-4">
                            <label className="block text-gray-400 mb-2">Phone Number</label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={handlePhoneChange}
                                placeholder="Enter phone number"
                                maxLength={14}
                                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                            />
                        </div>
                        <div className="mt-4">
                            <label className="block text-gray-400 mb-2">Home Address</label>
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Enter street address"
                                    value={street}
                                    onChange={(e) => setStreet(e.target.value)}
                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                />
                                <div className="grid grid-cols-3 gap-3">
                                    <input
                                        type="text"
                                        placeholder="Enter city"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        className="p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Enter state"
                                        value={state}
                                        onChange={(e) => setState(e.target.value)}
                                        className="p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Enter ZIP code"
                                        value={zipCode}
                                        onChange={(e) => setZipCode(e.target.value)}
                                        className="p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center bg-gray-800/50 p-4 rounded-lg">
                        <input
                            type="checkbox"
                            checked={subscribedToPromotions}
                            onChange={(e) => setSubscribedToPromotions(e.target.checked)}
                            className="mr-3 w-5 h-5"
                        />
                        <label className="text-gray-300">Subscribe to receive promotional emails and special offers</label>
                    </div>
                    
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            )}

            {/* Change Password Tab */}
            {activeTab === 'password' && (
                <div className="bg-gray-800/50 p-6 rounded-lg">
                    <h3 className="text-xl font-semibold mb-4">Change Password</h3>
                    <p className="text-gray-400 mb-4">To change your password, please enter your current password and choose a new one.</p>
                    
                    {!showPasswordForm ? (
                        <button
                            onClick={() => setShowPasswordForm(true)}
                            className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
                        >
                            Change Password
                        </button>
                    ) : (
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div>
                                <label className="block text-gray-400 mb-2">Current Password <span className="text-red-500">*</span></label>
                                <input
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    placeholder="Enter your current password"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-400 mb-2">New Password <span className="text-red-500">*</span></label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    placeholder="Enter your new password"
                                />
                                <div className="mt-2 text-xs space-y-1">
                                    <p className={`${validatePassword(newPassword).hasMinLength ? 'text-green-500' : 'text-gray-500'}`}>✓ At least 8 characters</p>
                                    <p className={`${validatePassword(newPassword).hasUpperCase ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one uppercase letter</p>
                                    <p className={`${validatePassword(newPassword).hasNumber ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one number</p>
                                    <p className={`${validatePassword(newPassword).hasSpecialChar ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one special character (!@#$%^&*)</p>
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-400 mb-2">Confirm New Password <span className="text-red-500">*</span></label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    placeholder="Confirm your new password"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
                                >
                                    {loading ? 'Updating...' : 'Update Password'}
                                </button>
                                <button
                                    type="button"
                                    disabled={loading}
                                    onClick={() => {
                                        setShowPasswordForm(false);
                                        setCurrentPassword('');
                                        setNewPassword('');
                                        setConfirmPassword('');
                                        setError('');
                                    }}
                                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {/* Payment Methods Tab */}
            {activeTab === 'payment' && (
                <div>
                    <div className="bg-gray-800/50 p-6 rounded-lg mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-semibold">Saved Payment Methods</h3>
                            {savedPaymentCards.length < 3 && !showAddCardForm && (
                                <button
                                    onClick={() => setShowAddCardForm(true)}
                                    className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
                                >
                                    + Add Card
                                </button>
                            )}
                        </div>
                        {loadingPaymentCard ? (
                            <p className="text-gray-400">Loading payment cards...</p>
                        ) : savedPaymentCards.length > 0 ? (
                            <div className="space-y-3">
                                {savedPaymentCards.map((card) => (
                                    <div key={card.id} className="flex items-center justify-between bg-gray-700 p-4 rounded-lg">
                                        <div className="flex-1">
                                            <p className="font-semibold">{card.cardType} ending in {card.cardNumber?.slice(-4)}</p>
                                            <p className="text-sm text-gray-400">Cardholder: {card.cardHolderName}</p>
                                            <p className="text-sm text-gray-400">Expires {(() => {
                                                const dateStr = card.expiryDate;
                                                const [year, month] = dateStr.split('-');
                                                return `${month}/${year.slice(-2)}`;
                                            })()}</p>
                                            {card.billingStreet && (
                                                <p className="text-sm text-gray-500 mt-1">
                                                    Billing: {card.billingStreet}, {card.billingCity}, {card.billingState} {card.billingZipCode}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => editPaymentCard(card)}
                                                className="text-blue-500 hover:text-blue-600 font-semibold"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => removePaymentMethod(card.id)}
                                                className="text-red-600 hover:text-red-700 font-semibold"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400">No payment methods saved yet.</p>
                        )}
                        {savedPaymentCards.length >= 3 && !showAddCardForm && (
                            <p className="text-gray-400 mt-4 text-sm">Maximum of 3 payment cards reached.</p>
                        )}
                    </div>
                    
                    {showAddCardForm && (
                        <form onSubmit={handlePaymentSubmit} className="bg-gray-800/50 p-6 rounded-lg">
                            <h3 className="text-xl font-semibold mb-4">{editingCardId ? 'Update Payment Method' : 'Add Payment Method'}</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-400 mb-2">Card Type <span className="text-red-500">*</span></label>
                                    <select
                                        value={cardType}
                                        onChange={(e) => setCardType(e.target.value)}
                                        required
                                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    >
                                        <option value="">Select card type</option>
                                        <option value="Visa">Visa</option>
                                        <option value="Mastercard">Mastercard</option>
                                        <option value="American Express">American Express</option>
                                        <option value="Discover">Discover</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-gray-400 mb-2">Card Number <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={cardNumber}
                                        onChange={handleCardNumberChange}
                                        maxLength={19}
                                        required
                                        placeholder="1234 5678 9012 3456"
                                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 mb-2">Cardholder Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={cardHolderName}
                                        onChange={(e) => setCardHolderName(e.target.value)}
                                        required
                                        placeholder="John Doe"
                                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-gray-400 mb-2">Expiration Date <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={expirationDate}
                                            onChange={(e) => setExpirationDate(e.target.value)}
                                            required
                                            placeholder="MM/YY"
                                            maxLength={5}
                                            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 mb-2">CVV <span className="text-red-500">*</span></label>
                                        <input
                                            type="text"
                                            value={cvv}
                                            onChange={(e) => setCvv(e.target.value)}
                                            required
                                            placeholder="123"
                                            maxLength={4}
                                            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                        />
                                    </div>
                                </div>
                                
                                {/* Billing Address Section */}
                                <div className="border-t border-gray-700 pt-4 mt-4">
                                    <h4 className="text-lg font-semibold mb-3 text-gray-300">Billing Address (Optional)</h4>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-gray-400 mb-2">Street Address</label>
                                            <input
                                                type="text"
                                                value={billingStreet}
                                                onChange={(e) => setBillingStreet(e.target.value)}
                                                placeholder="123 Main St"
                                                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-gray-400 mb-2">City</label>
                                                <input
                                                    type="text"
                                                    value={billingCity}
                                                    onChange={(e) => setBillingCity(e.target.value)}
                                                    placeholder="City"
                                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-gray-400 mb-2">State</label>
                                                <input
                                                    type="text"
                                                    value={billingState}
                                                    onChange={(e) => setBillingState(e.target.value)}
                                                    placeholder="State"
                                                    maxLength={2}
                                                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-gray-400 mb-2">Zip Code</label>
                                            <input
                                                type="text"
                                                value={billingZipCode}
                                                onChange={(e) => setBillingZipCode(e.target.value)}
                                                placeholder="12345"
                                                maxLength={10}
                                                className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                                            />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
                                    >
                                        {loading ? 'Saving...' : (editingCardId ? 'Update Card' : 'Add Card')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={cancelCardEdit}
                                        disabled={loading}
                                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
};

export default EditProfilePage;
