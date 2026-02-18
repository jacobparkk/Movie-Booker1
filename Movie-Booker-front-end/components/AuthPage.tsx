
import React, { useState } from 'react';
import { AppAction, View, User, Role } from '../types';

interface LoginPageProps {
  users: User[];
  dispatch: React.Dispatch<AppAction>;
}

export const LoginPage: React.FC<LoginPageProps> = ({ users, dispatch }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // This is a mock authentication
    const user = users.find(u => u.email === email);
    if (user) { // In a real app, you'd check a hashed password
      dispatch({ type: 'LOGIN', payload: user });
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl">
      <h2 className="text-3xl font-bold text-center mb-6">Login</h2>
      {error && <p className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">{error}</p>}
      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-gray-400">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
        <div>
          <label className="block text-gray-400">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
        <button type="submit" className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg transition duration-300">
          Login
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

interface RegisterPageProps {
    dispatch: React.Dispatch<AppAction>;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ dispatch }) => {
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '', password: '', confirmPassword: '',
        cardType: '', cardNumber: '', expirationDate: '',
        street: '', city: '', state: '', zipCode: '',
        subscribedToPromotions: false
    });
    const [step, setStep] = useState(1);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleNext = () => {
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setError('');
        setStep(step + 1);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Mock registration
        const newUser: User = {
            id: `u${Date.now()}`,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: Role.USER,
            subscribedToPromotions: formData.subscribedToPromotions,
            paymentMethods: formData.cardNumber ? [{ id: 'pm1', cardType: formData.cardType, cardNumber: formData.cardNumber.slice(-4), expirationDate: formData.expirationDate }] : [],
            address: formData.street ? { street: formData.street, city: formData.city, state: formData.state, zipCode: formData.zipCode } : undefined,
        };
        dispatch({ type: 'REGISTER_USER', payload: newUser });
        // In a real app, you would show a confirmation page and send an email
    };

    return (
        <div className="max-w-2xl mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl">
            <h2 className="text-3xl font-bold text-center mb-6">Register</h2>
            {error && <p className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
                {step === 1 && (
                    <>
                        <h3 className="text-xl font-semibold mb-2">Account Information</h3>
                        <div><label className="block text-gray-400">Full Name <span className="text-red-500">*</span></label><input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <div><label className="block text-gray-400">Email <span className="text-red-500">*</span></label><input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <div><label className="block text-gray-400">Phone Number <span className="text-red-500">*</span></label><input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <div><label className="block text-gray-400">Password <span className="text-red-500">*</span></label><input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <div><label className="block text-gray-400">Confirm Password <span className="text-red-500">*</span></label><input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                        <button type="button" onClick={handleNext} className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg mt-4">Next</button>
                    </>
                )}
                {step === 2 && (
                    <>
                         <h3 className="text-xl font-semibold mb-2">Optional Information</h3>
                         <div className="border border-gray-700 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2">Payment Information (Optional)</h4>
                            <div><label className="block text-gray-400">Card Type</label><input type="text" name="cardType" value={formData.cardType} onChange={handleChange} className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div><label className="block text-gray-400">Card Number</label><input type="text" name="cardNumber" value={formData.cardNumber} onChange={handleChange} className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div><label className="block text-gray-400">Expiration Date (MM/YY)</label><input type="text" name="expirationDate" value={formData.expirationDate} onChange={handleChange} className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                         </div>
                         <div className="border border-gray-700 p-4 rounded-lg">
                            <h4 className="font-semibold mb-2">Address (Optional)</h4>
                            <div><label className="block text-gray-400">Street</label><input type="text" name="street" value={formData.street} onChange={handleChange} className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                            <div className="grid grid-cols-3 gap-4">
                                <div><label className="block text-gray-400">City</label><input type="text" name="city" value={formData.city} onChange={handleChange} className="p-2 bg-gray-800 rounded mt-1" /></div>
                                <div><label className="block text-gray-400">State</label><input type="text" name="state" value={formData.state} onChange={handleChange} className="p-2 bg-gray-800 rounded mt-1" /></div>
                                <div><label className="block text-gray-400">Zip Code</label><input type="text" name="zipCode" value={formData.zipCode} onChange={handleChange} className="p-2 bg-gray-800 rounded mt-1" /></div>
                            </div>
                        </div>
                        <div className="flex items-center"><input type="checkbox" name="subscribedToPromotions" checked={formData.subscribedToPromotions} onChange={handleChange} className="mr-2" /><label>Subscribe to promotions</label></div>
                        <div className="flex justify-between mt-4">
                            <button type="button" onClick={() => setStep(1)} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg">Back</button>
                            <button type="submit" className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-6 rounded-lg">Register</button>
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

interface EditProfilePageProps {
  user: User;
  dispatch: React.Dispatch<AppAction>;
}

export const EditProfilePage: React.FC<EditProfilePageProps> = ({ user, dispatch }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        phone: user.phone,
        subscribedToPromotions: user.subscribedToPromotions
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const updatedUser = { ...user, ...formData };
        dispatch({ type: 'UPDATE_USER', payload: updatedUser });
        alert('Profile updated successfully!');
        dispatch({ type: 'NAVIGATE', payload: View.HOME });
    };

    return (
        <div className="max-w-lg mx-auto mt-10 bg-gray-900 p-8 rounded-lg shadow-xl">
            <h2 className="text-3xl font-bold text-center mb-6">Edit Profile</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="block text-gray-400">Email (cannot be changed)</label><input type="email" value={user.email} disabled className="w-full p-2 bg-black text-gray-500 rounded mt-1" /></div>
                <div><label className="block text-gray-400">Full Name</label><input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                <div><label className="block text-gray-400">Phone Number</label><input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className="w-full p-2 bg-gray-800 rounded mt-1" /></div>
                <div className="flex items-center"><input type="checkbox" name="subscribedToPromotions" checked={formData.subscribedToPromotions} onChange={handleChange} className="mr-2" /><label>Subscribe to promotions</label></div>
                <button type="submit" className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg mt-4">Save Changes</button>
            </form>
        </div>
    );
};