import React, { useState, useEffect } from 'react';
import { AppAction, View, Booking, Movie, User } from '../../types';
import { bookingApi, authApi, pricingApi } from '../../services/api';

interface PaymentInfoPageProps {
  booking: Partial<Booking>;
  movie: Movie | undefined;
  currentUser: User | null;
  dispatch: React.Dispatch<AppAction>;
}

const PaymentInfoPage: React.FC<PaymentInfoPageProps> = ({ booking, movie, currentUser, dispatch }) => {
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardHolderName: '',
    expirationDate: '',
    cvv: '',
    billingAddress: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [savedCards, setSavedCards] = useState<any[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [useNewCard, setUseNewCard] = useState(false);
  const [loadingCards, setLoadingCards] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useHomeAddress, setUseHomeAddress] = useState(false);
  const [homeAddress, setHomeAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: ''
  });
  const [pricing, setPricing] = useState<any>({
    CHILD_PRICE: 8.50,
    ADULT_PRICE: 14.00,
    SENIOR_PRICE: 9.50,
    ONLINE_FEE: 1.50,
    SALES_TAX: 0.07,
  });

  // Fetch pricing settings
  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const response = await pricingApi.getAllPricing();
        if (response.success && response.data) {
          const pricingMap: any = {};
          response.data.forEach((setting: any) => {
            pricingMap[setting.settingKey] = setting.settingValue;
          });
          setPricing(pricingMap);
        }
      } catch (error) {
        console.error('Failed to fetch pricing:', error);
        // Keep default pricing if fetch fails
      }
    };
    fetchPricing();
  }, []);

  // Fetch saved payment cards and auto-fill billing address
  useEffect(() => {
    const fetchUserData = async () => {
      if (!currentUser?.id) return;
      
      try {
        setLoadingCards(true);
        
        // Fetch saved payment cards
        const cards = await authApi.getAllPaymentCards(currentUser.id);
        setSavedCards(cards || []);
        
        // Fetch user profile to get home address
        const userProfile = await authApi.getProfile(currentUser.id);
        
        // Store home address separately
        if (userProfile.address) {
          const home = {
            street: userProfile.address?.street || '',
            city: userProfile.address?.city || '',
            state: userProfile.address?.state || '',
            zipCode: userProfile.address?.zipCode || ''
          };
          setHomeAddress(home);
          
          // Auto-fill billing address with home address initially
          setFormData(prev => ({
            ...prev,
            billingAddress: home.street,
            city: home.city,
            state: home.state,
            zipCode: home.zipCode,
          }));
          setUseHomeAddress(true); // Default to using home address
        }
        
        // If user has saved cards, default to using them
        if (cards && cards.length > 0) {
          setUseNewCard(false);
        } else {
          setUseNewCard(true);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      } finally {
        setLoadingCards(false);
      }
    };

    fetchUserData();
  }, [currentUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // If user manually edits billing address, uncheck "use home address"
    if (['billingAddress', 'city', 'state', 'zipCode'].includes(name)) {
      setUseHomeAddress(false);
    }
  };

  const handleUseHomeAddress = () => {
    if (!useHomeAddress) {
      // Fill billing address with home address
      setFormData(prev => ({
        ...prev,
        billingAddress: homeAddress.street,
        city: homeAddress.city,
        state: homeAddress.state,
        zipCode: homeAddress.zipCode,
      }));
    }
    setUseHomeAddress(!useHomeAddress);
  };

  const handleCardSelection = (cardId: string) => {
    setSelectedCardId(cardId);
    const selectedCard = savedCards.find(card => card.id === cardId);
    
    if (selectedCard) {
      // Auto-fill the form with selected card data (for CVV entry)
      setFormData(prev => ({
        ...prev,
        cardNumber: selectedCard.cardNumber || '',
        cardHolderName: selectedCard.cardHolderName || '',
        expirationDate: (() => {
          const dateStr = selectedCard.expiryDate;
          const [year, month] = dateStr.split('-');
          return `${month}/${year.slice(-2)}`;
        })(),
        cvv: '', // Always require CVV for security
        // Update billing address from selected card
        billingAddress: selectedCard.billingStreet || homeAddress.street,
        city: selectedCard.billingCity || homeAddress.city,
        state: selectedCard.billingState || homeAddress.state,
        zipCode: selectedCard.billingZipCode || homeAddress.zipCode,
      }));
      
      // If card has no billing address, default to home address
      if (!selectedCard.billingStreet) {
        setUseHomeAddress(true);
      } else {
        setUseHomeAddress(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate form based on whether using saved card or new card
    if (useNewCard || !selectedCardId) {
      if (!formData.cardNumber || !formData.cardHolderName || !formData.expirationDate || !formData.cvv) {
        setError('Please fill in all required payment fields');
        setLoading(false);
        return;
      }
    } else {
      // For saved cards, only CVV is required
      if (!formData.cvv) {
        setError('Please enter CVV for the selected card');
        setLoading(false);
        return;
      }
    }

    try {
      if (!currentUser || !booking.showtimeId || !movie) {
        setError('Booking information is missing');
        setLoading(false);
        return;
      }

      // Create tickets data for backend
      const tickets = booking.seats?.map(seat => ({
        seatNumber: seat.id,
        ticketType: seat.ageCategory,
        price: seat.price
      })) || [];

      // Create booking via API
      const bookingData = {
        userId: parseInt(currentUser.id),
        showtimeId: parseInt(booking.showtimeId as string),
        totalPrice: booking.totalPrice,
        tickets: tickets,
        promotionCode: (booking as any).promotionCode || null // Include promotion code if present
      };

      const savedBooking = await bookingApi.createBooking(bookingData);

      // Find the showtime details from the movie
      const showtime = movie.showtimes.find(st => st.id === booking.showtimeId);

      // Update booking details with the saved booking ID and showtime details
      const updatedBooking = {
        ...booking,
        id: savedBooking.id.toString(),
        totalPrice: savedBooking.totalPrice, // Use the actual total from backend (includes discount)
        showDate: showtime?.showDate,
        showTime: showtime?.showTime,
      };

      dispatch({ type: 'CONFIRM_BOOKING', payload: updatedBooking });
      dispatch({ type: 'NAVIGATE', payload: View.ORDER_CONFIRMATION });
    } catch (error) {
      setError('Payment processing failed. Please try again.');
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    const subtotal = booking.seats?.reduce((acc, seat) => acc + seat.price, 0) || 0;
    const fee = pricing.ONLINE_FEE;
    const tax = (subtotal + fee) * pricing.SALES_TAX;
    return { subtotal, fee, tax, total: subtotal + fee + tax };
  };

  const { subtotal, fee, tax, total } = calculateTotal();

  return (
    <div className="max-w-5xl mx-auto bg-gray-900 rounded-2xl shadow-lg p-8 animate-fade-in-up">
      <h1 className="text-3xl font-bold mb-6">Payment Information</h1>
      
      {error && (
        <div className="bg-red-500/20 text-red-400 p-4 rounded-lg mb-6">
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800/50 p-6 rounded-lg sticky top-4">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            {movie && (
              <>
                <div className="mb-4">
                  <img src={movie.posterUrl} alt={movie.title} className="w-full rounded-lg mb-3" />
                  <p className="font-semibold">{movie.title}</p>
                </div>
                <div className="space-y-2 text-sm text-gray-300 mb-4">
                  <p>Showtime: {(() => {
                    const showtime = movie.showtimes?.find(st => st.id === booking.showtimeId);
                    if (showtime) {
                      // Parse date without timezone conversion
                      const [year, month, day] = showtime.showDate.split('-');
                      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                      return `${date.toLocaleDateString()} at ${showtime.showTime}`;
                    }
                    if (booking.showDate && booking.showTime) {
                      const [year, month, day] = booking.showDate.split('-');
                      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                      return `${date.toLocaleDateString()} at ${booking.showTime}`;
                    }
                    return 'N/A';
                  })()}</p>
                  <p>Seats: {booking.seats?.map(s => s.id).join(', ') || ''}</p>
                  <p>Total Tickets: {booking.seats?.length || 0}</p>
                </div>
              </>
            )}
            <div className="border-t border-gray-700 pt-4 space-y-2">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Online Fee:</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Sales Tax:</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t border-gray-700 pt-2 mt-2">
                <span>Total:</span>
                <span className="text-red-600">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Saved Cards Section */}
            {!useNewCard && savedCards.length > 0 && (
              <div className="bg-gray-800/50 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Select Payment Method</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setUseNewCard(true);
                      setSelectedCardId(null);
                      setFormData(prev => ({
                        ...prev,
                        cardNumber: '',
                        cardHolderName: '',
                        expirationDate: '',
                        cvv: '',
                      }));
                    }}
                    className="text-sm text-blue-500 hover:text-blue-400"
                  >
                    + Use New Card
                  </button>
                </div>
                
                {loadingCards ? (
                  <p className="text-gray-400">Loading saved cards...</p>
                ) : (
                  <div className="space-y-3">
                    {savedCards.map(card => (
                      <div
                        key={card.id}
                        onClick={() => handleCardSelection(card.id)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedCardId === card.id
                            ? 'border-red-600 bg-red-900/20'
                            : 'border-gray-700 bg-gray-700 hover:border-gray-600'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="savedCard"
                              checked={selectedCardId === card.id}
                              onChange={() => handleCardSelection(card.id)}
                              className="w-4 h-4"
                            />
                            <div>
                              <p className="font-semibold">
                                {card.cardType} •••• {card.cardNumber?.slice(-4)}
                              </p>
                              <p className="text-sm text-gray-400">
                                {card.cardHolderName} | Exp: {(() => {
                                  const dateStr = card.expiryDate;
                                  const [year, month] = dateStr.split('-');
                                  return `${month}/${year.slice(-2)}`;
                                })()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* CVV input for selected card */}
                {selectedCardId && (
                  <div className="mt-4">
                    <label className="block text-gray-400 mb-2">CVV <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="cvv"
                      value={formData.cvv}
                      onChange={handleChange}
                      placeholder="123"
                      maxLength={4}
                      required
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                    <p className="text-xs text-gray-500 mt-1">For security, please enter your CVV</p>
                  </div>
                )}
              </div>
            )}

            {/* New Card Form */}
            {(useNewCard || savedCards.length === 0) && (
              <div className="bg-gray-800/50 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold">Card Information</h2>
                  {savedCards.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setUseNewCard(false);
                        setFormData(prev => ({
                          ...prev,
                          cardNumber: '',
                          cardHolderName: '',
                          expirationDate: '',
                          cvv: '',
                        }));
                      }}
                      className="text-sm text-blue-500 hover:text-blue-400"
                    >
                      ← Use Saved Card
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 mb-2">Card Number <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      required
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 mb-2">Cardholder Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      name="cardHolderName"
                      value={formData.cardHolderName}
                      onChange={handleChange}
                      placeholder="John Doe"
                      required
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-400 mb-2">Expiration Date <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="expirationDate"
                        value={formData.expirationDate}
                        onChange={handleChange}
                        placeholder="MM/YY"
                        maxLength={5}
                        required
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-2">CVV <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleChange}
                        placeholder="123"
                        maxLength={4}
                        required
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Billing Address */}
            <div className="bg-gray-800/50 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4">Billing Address</h2>
              
              {/* Toggle Button */}
              <button
                type="button"
                onClick={handleUseHomeAddress}
                className={`w-full mb-4 py-3 px-4 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
                  useHomeAddress 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
              >
                {useHomeAddress ? (
                  <>
                    <span>✓</span>
                    <span>Using Home Address</span>
                  </>
                ) : (
                  <>
                    <span>🏠</span>
                    <span>Use Home Address as Billing Address</span>
                  </>
                )}
              </button>

              {/* Show home address when using it */}
              {useHomeAddress && homeAddress.street && (
                <div className="bg-green-900/20 border border-green-700 p-4 rounded-lg mb-4">
                  <p className="text-green-400 text-sm font-semibold mb-2">Billing Address (from your profile):</p>
                  <p className="text-gray-300 text-sm">
                    {homeAddress.street}<br />
                    {homeAddress.city}, {homeAddress.state} {homeAddress.zipCode}
                  </p>
                  <button
                    type="button"
                    onClick={handleUseHomeAddress}
                    className="mt-3 text-blue-400 hover:text-blue-300 text-sm underline"
                  >
                    Enter a different billing address
                  </button>
                </div>
              )}

              {/* Billing address form (hidden when using home address) */}
              {!useHomeAddress && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-400 mb-2">Street Address</label>
                    <input
                      type="text"
                      name="billingAddress"
                      value={formData.billingAddress}
                      onChange={handleChange}
                      placeholder="123 Main St"
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-gray-400 mb-2">City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="City"
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-2">State</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        placeholder="State"
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-2">ZIP Code</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        placeholder="12345"
                        className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Security Info */}
            <div className="bg-blue-500/20 border border-blue-500/30 p-4 rounded-lg flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <p className="text-sm text-blue-300">
                Your payment information is secured with industry-standard encryption. We do not store your full card details.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => dispatch({ type: 'NAVIGATE', payload: View.BOOKING })}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300"
              >
                ← Back to Booking
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-red-700 hover:bg-red-800 disabled:bg-gray-600 text-white font-bold py-3 rounded-lg transition duration-300 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : `Pay $${total.toFixed(2)}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentInfoPage;

