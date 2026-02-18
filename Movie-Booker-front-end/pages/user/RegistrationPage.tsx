import React, { useState, useEffect } from 'react';
import { AppAction, View, User, Role } from '../../types';
import { authApi } from '../../services/api';

interface RegisterPageProps {
    dispatch: React.Dispatch<AppAction>;
    prefilledData?: { email: string; password: string };
}

const RegistrationPage: React.FC<RegisterPageProps> = ({ dispatch, prefilledData }) => {
    const [formData, setFormData] = useState({
        username: '',
        firstName: '',
        lastName: '',
        name: '', 
        email: prefilledData?.email || '', 
        phone: '', 
        password: prefilledData?.password || '', 
        confirmPassword: prefilledData?.password || '',
        cardType: '', 
        cardNumber: '',
        cardHolderName: '',
        expirationDate: '',
        cvv: '',
        street: '', 
        city: '', 
        state: '', 
        zipCode: '',
        billingStreet: '',
        billingCity: '',
        billingState: '',
        billingZipCode: '',
        subscribedToPromotions: false
    });
    const [step, setStep] = useState(1);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Pre-fill form if coming from failed login
    useEffect(() => {
        if (prefilledData) {
            setFormData(prev => ({
                ...prev,
                email: prefilledData.email,
                password: prefilledData.password,
                confirmPassword: prefilledData.password
            }));
        }
    }, [prefilledData]);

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const target = e.target as HTMLInputElement;
        const { name, value, type } = target;
        const checked = target.checked;
        
        if (name === 'phone') {
            // Save cursor position before formatting
            const cursorPosition = target.selectionStart || 0;
            const oldValue = formData.phone;

            // Count digits before cursor in old value
            const digitsBeforeCursor = oldValue.slice(0, cursorPosition).replace(/\D/g, '').length;

            // Format the phone number for display
            const formattedPhone = formatPhoneNumber(value);
            setFormData(prev => ({ ...prev, [name]: formattedPhone }));

            // Restore cursor position after formatting
            setTimeout(() => {
                if (target) {
                    // Find position for digitsBeforeCursor + 1 (place cursor after newly typed digit)
                    let digitCount = 0;
                    let newCursorPos = formattedPhone.length;
                    const targetDigitIndex = digitsBeforeCursor + 1;
                    for (let i = 0; i < formattedPhone.length; i++) {
                        if (/\d/.test(formattedPhone[i])) {
                            digitCount++;
                            if (digitCount >= targetDigitIndex) {
                                newCursorPos = i + 1; // place after this digit
                                break;
                            }
                        }
                    }
                    // If user was deleting (digitsBeforeCursor may be 0), ensure cursor is at least 0
                    if (newCursorPos < 0) newCursorPos = 0;
                    if (newCursorPos > formattedPhone.length) newCursorPos = formattedPhone.length;
                    target.setSelectionRange(newCursorPos, newCursorPos);
                }
            }, 0);
        } else if (name === 'cardNumber') {
            // Save cursor position before formatting
            const cursorPosition = target.selectionStart || 0;
            const oldValue = formData.cardNumber;

            // Count digits before cursor in old value
            const digitsBeforeCursor = oldValue.slice(0, cursorPosition).replace(/\D/g, '').length;

            // Format the card number for display
            const formattedCard = formatCardNumber(value);
            setFormData(prev => ({ ...prev, [name]: formattedCard }));

            // Restore cursor position after formatting
            setTimeout(() => {
                if (target) {
                    // Find position for digitsBeforeCursor + 1 (place cursor after newly typed digit)
                    let digitCount = 0;
                    let newCursorPos = formattedCard.length;
                    const targetDigitIndex = digitsBeforeCursor + 1;
                    for (let i = 0; i < formattedCard.length; i++) {
                        if (/\d/.test(formattedCard[i])) {
                            digitCount++;
                            if (digitCount >= targetDigitIndex) {
                                newCursorPos = i + 1; // place after this digit
                                break;
                            }
                        }
                    }
                    if (newCursorPos < 0) newCursorPos = 0;
                    if (newCursorPos > formattedCard.length) newCursorPos = formattedCard.length;
                    target.setSelectionRange(newCursorPos, newCursorPos);
                }
            }, 0);
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        }
    };

    const handleNext = () => {
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address (e.g., user@example.com)');
            return;
        }
        
        // Validate password requirements
        const passwordValidation = validatePassword(formData.password);
        if (!passwordValidation.isValid) {
            const missing = [];
            if (!passwordValidation.hasMinLength) missing.push('at least 8 characters');
            if (!passwordValidation.hasUpperCase) missing.push('one uppercase letter');
            if (!passwordValidation.hasNumber) missing.push('one number');
            if (!passwordValidation.hasSpecialChar) missing.push('one special character');
            setError(`Password must contain: ${missing.join(', ')}`);
            return;
        }
        
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setError('');
        setStep(step + 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validate required fields
        if (!formData.username || !formData.firstName || !formData.lastName || !formData.email || !formData.password) {
            setError('Please fill in all required fields');
            setLoading(false);
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            setLoading(false);
            return;
        }

        try {
            // Remove formatting from phone number before sending to database
            const cleanPhone = formData.phone.replace(/\D/g, '');
            
            // Prepare registration data with phone and billing address at user level
            const registrationData: any = {
                username: formData.username,
                email: formData.email,
                password: formData.password,
                firstName: formData.firstName,
                lastName: formData.lastName,
                phone: cleanPhone || null,
                street: formData.street || null,
                city: formData.city || null,
                state: formData.state || null,
                zipCode: formData.zipCode || null,
                subscribedToPromotions: formData.subscribedToPromotions
            };

            // Add payment card if any card information is provided
            if (formData.cardNumber) {
                const paymentCard: any = {};
                
                // Remove formatting from card number before sending to database
                const cleanCardNumber = formData.cardNumber.replace(/\D/g, '');
                
                // Only add card-specific fields
                if (formData.cardType) paymentCard.cardType = formData.cardType;
                if (cleanCardNumber) paymentCard.cardNumber = cleanCardNumber;
                if (formData.cardHolderName) {
                    paymentCard.cardHolderName = formData.cardHolderName;
                } else {
                    paymentCard.cardHolderName = `${formData.firstName} ${formData.lastName}`;
                }
                
                // Handle expiry date
                if (formData.expirationDate) {
                    const formattedDate = formatExpiryDateForBackend(formData.expirationDate);
                    if (formattedDate) {
                        paymentCard.expiryDate = formattedDate;
                    }
                }
                
                // Add CVV if provided
                if (formData.cvv) {
                    paymentCard.cvv = formData.cvv;
                }
                
                // Add billing address if provided
                if (formData.billingStreet) {
                    paymentCard.billingStreet = formData.billingStreet;
                }
                if (formData.billingCity) {
                    paymentCard.billingCity = formData.billingCity;
                }
                if (formData.billingState) {
                    paymentCard.billingState = formData.billingState;
                }
                if (formData.billingZipCode) {
                    paymentCard.billingZipCode = formData.billingZipCode;
                }
                
                registrationData.paymentCard = paymentCard;
                
                console.log('Payment card data being sent:', paymentCard);
            }
            
            console.log('Registration data being sent:', registrationData);
            const response = await authApi.register(registrationData);

            if (response.success) {
                // Navigate to registration confirmation page with credentials for auto-login
                dispatch({ 
                    type: 'NAVIGATE_TO_CONFIRMATION_WITH_CREDENTIALS', 
                    payload: { 
                        email: formData.email, 
                        password: formData.password 
                    } 
                });
            }
        } catch (error: any) {
            setError(error.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    // Helper function to format expiry date from MM/YY to YYYY-MM-DD for backend
    const formatExpiryDateForBackend = (expiryDate: string): string => {
        if (!expiryDate || expiryDate.length < 5) return '';
        
        const parts = expiryDate.split('/');
        if (parts.length !== 2) return '';
        
        const month = parts[0].padStart(2, '0');
        const year = parts[1].length === 2 ? '20' + parts[1] : parts[1];
        
        // Return as YYYY-MM-DD (last day of the month to avoid timezone issues)
        const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
        return `${year}-${month}-${lastDay}`;
    };

    return (
        <div className="max-w-2xl mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl animate-fade-in-up">
            <h2 className="text-3xl font-bold text-center mb-6">Register</h2>
            {error && <p className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                {step === 1 && (
                    <>
                        <h3 className="text-xl font-semibold mb-2">Account Information</h3>
                        <div><label className="block text-gray-400">Username <span className="text-red-500">*</span></label><input type="text" name="username" value={formData.username} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="block text-gray-400">First Name <span className="text-red-500">*</span></label><input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div><label className="block text-gray-400">Last Name <span className="text-red-500">*</span></label><input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        </div>
                        <div><label className="block text-gray-400">Email <span className="text-red-500">*</span></label><input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" autoComplete="email" /></div>
                        <div><label className="block text-gray-400">Phone Number</label><input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2 bg-gray-800 rounded mt-1" autoComplete="tel" /></div>
                        <div>
                            <label className="block text-gray-400">Password <span className="text-red-500">*</span></label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" autoComplete="new-password" />
                            <div className="mt-1 text-xs space-y-1">
                                <p className={`${validatePassword(formData.password).hasMinLength ? 'text-green-500' : 'text-gray-500'}`}>✓ At least 8 characters</p>
                                <p className={`${validatePassword(formData.password).hasUpperCase ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one uppercase letter</p>
                                <p className={`${validatePassword(formData.password).hasNumber ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one number</p>
                                <p className={`${validatePassword(formData.password).hasSpecialChar ? 'text-green-500' : 'text-gray-500'}`}>✓ At least one special character (!@#$%^&*)</p>
                            </div>
                        </div>
                        <div><label className="block text-gray-400">Confirm Password <span className="text-red-500">*</span></label><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <button type="button" onClick={handleNext} className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg mt-4">Next</button>
                    </>
                )}
                {step === 2 && (
                    <>
                         <h3 className="text-xl font-semibold mb-2">Optional Information</h3>
                         <div className="border border-gray-700 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2">Payment Information (Optional)</h4>
                            <div><label className="block text-gray-400">Card Type</label>
                                <select 
                                    name="cardType" 
                                    value={formData.cardType} 
                                    onChange={handleChange} 
                                    className="w-full p-2 bg-gray-800 rounded mt-1"
                                >
                                    <option value="">Select card type</option>
                                    <option value="Visa">Visa</option>
                                    <option value="Mastercard">Mastercard</option>
                                    <option value="American Express">American Express</option>
                                    <option value="Discover">Discover</option>
                                </select>
                            </div>
                            <div><label className="block text-gray-400">Card Number</label><input type="text" name="cardNumber" value={formData.cardNumber} onChange={handleChange} placeholder="1234 5678 9012 3456" className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div><label className="block text-gray-400">Cardholder Name</label><input type="text" name="cardHolderName" value={formData.cardHolderName} onChange={handleChange} placeholder="Name on card" className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-gray-400">Expiration Date (MM/YY)</label><input type="text" name="expirationDate" value={formData.expirationDate} onChange={handleChange} placeholder="12/25" className="w-full p-2 bg-gray-800 rounded mt-1" maxLength={5} /></div>
                                <div><label className="block text-gray-400">CVV</label><input type="text" name="cvv" value={formData.cvv} onChange={handleChange} placeholder="123" className="w-full p-2 bg-gray-800 rounded mt-1" maxLength={4} /></div>
                            </div>
                            <div className="border-t border-gray-600 mt-4 pt-4">
                                <h5 className="text-sm font-semibold mb-2 text-gray-300">Billing Address (Optional)</h5>
                                <div><label className="block text-gray-400 text-sm">Street</label><input type="text" name="billingStreet" value={formData.billingStreet} onChange={handleChange} placeholder="123 Main St" className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                                <div className="grid grid-cols-3 gap-4 mt-2">
                                    <div><label className="block text-gray-400 text-sm">City</label><input type="text" name="billingCity" value={formData.billingCity} onChange={handleChange} placeholder="City" className="p-2 bg-gray-800 rounded mt-1" /></div>
                                    <div><label className="block text-gray-400 text-sm">State</label><input type="text" name="billingState" value={formData.billingState} onChange={handleChange} placeholder="CA" className="p-2 bg-gray-800 rounded mt-1" maxLength={2} /></div>
                                    <div><label className="block text-gray-400 text-sm">Zip Code</label><input type="text" name="billingZipCode" value={formData.billingZipCode} onChange={handleChange} placeholder="12345" className="p-2 bg-gray-800 rounded mt-1" maxLength={10} /></div>
                                </div>
                            </div>
                         </div>
                         <div className="border border-gray-700 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2">Home Address (Optional)</h4>
                            <div><label className="block text-gray-400">Street</label><input type="text" name="street" value={formData.street} onChange={handleChange} className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div className="grid grid-cols-3 gap-4">
                                <div><label className="block text-gray-400">City</label><input type="text" name="city" value={formData.city} onChange={handleChange} className="p-2 bg-gray-800 rounded mt-1" /></div>
                                <div><label className="block text-gray-400">State</label><input type="text" name="state" value={formData.state} onChange={handleChange} className="p-2 bg-gray-800 rounded mt-1" /></div>
                                <div><label className="block text-gray-400">Zip Code</label><input type="text" name="zipCode" value={formData.zipCode} onChange={handleChange} className="p-2 bg-gray-800 rounded mt-1" /></div>
                            </div>
                        </div>
                        <div className="flex items-center"><input type="checkbox" name="subscribedToPromotions" checked={formData.subscribedToPromotions} onChange={handleChange} className="mr-2" /><label>Subscribe to promotions</label></div>
                        <div className="flex justify-between mt-4">
                            <button type="button" onClick={() => setStep(1)} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg" disabled={loading}>Back</button>
                            <button type="submit" className="bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg" disabled={loading}>
                                {loading ? 'Creating Account...' : 'Register'}
                            </button>
                        </div>
                    </>
                )}
            </form>
            <p className="text-center mt-4 text-gray-400">
                Already have an account?{' '}
                <button onClick={() => dispatch({ type: 'NAVIGATE', payload: View.LOGIN })} className="text-red-600 hover:underline">
                    Login
                </button>
            </p>
        </div>
    );
};

export default RegistrationPage;
