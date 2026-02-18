import React, { useState, useMemo, useEffect } from 'react';
import { Movie, AppAction, User, AgeCategory, Showtime, Seat, View } from '../../types';
import { bookingApi, promotionApi, pricingApi } from '../../services/api';
import SeatSelector from '../../components/SeatSelector';

// Step 1: Showtime Selector
const ShowtimeSelector: React.FC<{ showtimes: Showtime[]; onSelect: (st: Showtime) => void }> = ({ showtimes, onSelect }) => {
  // Filter out past showtimes as a safety measure
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const futureShowtimes = showtimes.filter(st => {
    const showtimeDate = new Date(st.showDate);
    showtimeDate.setHours(0, 0, 0, 0);
    return showtimeDate >= today;
  });

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Select Showtime</h2>
      {futureShowtimes.length === 0 ? (
        <p className="text-gray-400">No upcoming showtimes available.</p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {futureShowtimes.map(st => (
            <button
              key={st.id}
              onClick={() => onSelect(st)}
              className="bg-gray-800 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              {new Date(`${st.showDate}T${st.showTime}`).toLocaleString([], { 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Step 3 & 4: Order Summary and Checkout
const OrderSummary: React.FC<{ 
  seats: Seat[]; 
  onUpdateSeat: (seatId: string, ageCategory: AgeCategory) => void;
  onDeleteSeat: (seatId: string) => void;
  onSubmit: (promoCode: string) => void;
  currentUser: User | null;
  onlineFee: number;
  salesTax: number;
}> = ({ seats, onUpdateSeat, onDeleteSeat, onSubmit, currentUser, onlineFee, salesTax }) => {
  const [promoCode, setPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [validatingPromo, setValidatingPromo] = useState(false);
  
  const subtotal = useMemo(() => seats.reduce((acc, seat) => acc + seat.price, 0), [seats]);
  const fee = onlineFee;
  const discount = (subtotal + fee) * (discountPercentage / 100);
  const tax = (subtotal + fee - discount) * salesTax;
  const total = subtotal + fee - discount + tax;

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoMessage('Please enter a promotion code');
      return;
    }
    
    setValidatingPromo(true);
    setPromoMessage('');
    
    try {
      const result = await promotionApi.validatePromotion(promoCode);
      
      if (result.valid) {
        setDiscountPercentage(result.discountPercentage);
        setPromoMessage(`✓ ${result.discountPercentage}% discount applied!`);
      } else {
        setDiscountPercentage(0);
        setPromoMessage(`✗ ${result.message}`);
      }
    } catch (error) {
      setDiscountPercentage(0);
      setPromoMessage('✗ Error validating promotion code');
      console.error('Promotion validation error:', error);
    } finally {
      setValidatingPromo(false);
    }
  };
  
  return (
    <div>
        <h2 className="text-2xl font-bold mb-4">Order Summary</h2>
        <div className="bg-gray-800/50 p-6 rounded-lg space-y-4">
            {seats.map(seat => (
                <div key={seat.id} className="flex justify-between items-center">
                    <div>
                        <p className="font-bold">Seat {seat.id}</p>
                        <select
                            value={seat.ageCategory}
                            onChange={(e) => onUpdateSeat(seat.id, e.target.value as AgeCategory)}
                            className="bg-gray-700 rounded p-1 mt-1 text-sm"
                        >
                            {Object.values(AgeCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div className="flex items-center gap-4">
                        <p>${seat.price.toFixed(2)}</p>
                        <button onClick={() => onDeleteSeat(seat.id)} className="text-red-600 hover:text-red-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-6 bg-gray-800/50 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-4">Checkout</h3>
            <div className="space-y-2 text-gray-300">
                <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Online Fee</span><span>${fee.toFixed(2)}</span></div>
                {discountPercentage > 0 && (
                  <div className="flex justify-between text-green-400"><span>Discount ({discountPercentage}%)</span><span>-${discount.toFixed(2)}</span></div>
                )}
                <div className="flex justify-between"><span>Sales Tax ({(salesTax * 100).toFixed(0)}%)</span><span>${tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-white font-bold text-xl border-t border-gray-700 pt-2 mt-2"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
            <div className="mt-4">
                <label className="block text-sm font-medium text-gray-400">Promotion Code</label>
                <div className="flex gap-2 mt-1">
                  <input 
                    type="text" 
                    value={promoCode} 
                    onChange={e => setPromoCode(e.target.value.toUpperCase())} 
                    className="flex-1 p-2 bg-gray-700 rounded" 
                    placeholder="Enter code"
                  />
                  <button
                    onClick={handleApplyPromo}
                    disabled={validatingPromo}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold disabled:bg-gray-600"
                  >
                    {validatingPromo ? 'Checking...' : 'Apply'}
                  </button>
                </div>
                {promoMessage && (
                  <p className={`text-sm mt-2 ${promoMessage.startsWith('✓') ? 'text-green-400' : 'text-red-400'}`}>
                    {promoMessage}
                  </p>
                )}
            </div>
            <button
                onClick={() => onSubmit(discountPercentage > 0 ? promoCode : '')}
                disabled={!currentUser}
                className="w-full mt-6 bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-lg transition disabled:bg-gray-600 disabled:cursor-not-allowed"
            >
                {currentUser ? 'Confirm & Pay' : 'Please Login to Book'}
            </button>
        </div>
    </div>
  );
};


// Main Booking Page Component
interface BookingPageProps {
  movie: Movie;
  currentUser: User | null;
  dispatch: React.Dispatch<AppAction>;
}

const BookingPage: React.FC<BookingPageProps> = ({ movie, currentUser, dispatch }) => {
  const [step, setStep] = useState(1);
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [pricing, setPricing] = useState<any>({
    CHILD_PRICE: 8.50,
    ADULT_PRICE: 14.00,
    SENIOR_PRICE: 9.50,
    ONLINE_FEE: 1.50,
    SALES_TAX: 0.07,
  });
  const [loadingPricing, setLoadingPricing] = useState(true);

  // Fetch pricing on component mount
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
      } finally {
        setLoadingPricing(false);
      }
    };
    fetchPricing();
  }, []);
  
  const handleShowtimeSelect = (st: Showtime) => {
    setSelectedShowtime(st);
    setStep(2);
  };
  
  const updateSeat = (seatId: string, ageCategory: AgeCategory) => {
    const priceMap: Record<AgeCategory, number> = {
      [AgeCategory.CHILD]: pricing.CHILD_PRICE,
      [AgeCategory.ADULT]: pricing.ADULT_PRICE,
      [AgeCategory.SENIOR]: pricing.SENIOR_PRICE,
    };
    const price = priceMap[ageCategory];
    const existingSeat = selectedSeats.find(s => s.id === seatId);
    if(existingSeat) {
        setSelectedSeats(selectedSeats.map(s => s.id === seatId ? { ...s, ageCategory, price } : s));
    } else {
        setSelectedSeats([...selectedSeats, { id: seatId, ageCategory, price }]);
    }
  };
  
  const deleteSeat = (seatId: string) => {
    setSelectedSeats(selectedSeats.filter(s => s.id !== seatId));
  };
  
  const handleCheckout = async (promoCode: string) => {
    if (!currentUser || !selectedShowtime) return;
    
    // Store booking details and navigate to payment info page
    const subtotal = selectedSeats.reduce((acc, seat) => acc + seat.price, 0);
    const total = subtotal + pricing.ONLINE_FEE + (subtotal + pricing.ONLINE_FEE) * pricing.SALES_TAX;
    
    const frontendBooking = {
      userId: currentUser.id,
      movieId: movie.id,
      showtimeId: selectedShowtime.id || '1',
      seats: selectedSeats,
      totalPrice: total,
      bookingDate: new Date().toISOString(),
      promotionCode: promoCode || undefined, // Include promotion code
    };
    
    dispatch({ type: 'SET_BOOKING_DETAILS', payload: frontendBooking });
    dispatch({ type: 'NAVIGATE', payload: View.PAYMENT_INFO });
  };
  
  const isNowPlaying = new Date(movie.releaseDate) <= new Date();

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
        <button onClick={() => dispatch({type: 'NAVIGATE', payload: View.HOME})} className="mb-6 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition">&larr; Back to Movies</button>
        <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-full md:w-1/3">
                <img src={movie.posterUrl} alt={movie.title} className="rounded-lg shadow-lg w-full" />
                <h1 className="text-3xl font-bold mt-4">{movie.title}</h1>
                <p className="text-gray-400 mt-2">{movie.synopsis}</p>
            </div>
            <div className="w-full md:w-2/3 bg-gray-900 p-8 rounded-lg shadow-xl">
            { !isNowPlaying ? (
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">Coming Soon!</h2>
                    <p>This movie is not yet available for booking.</p>
                </div>
            ) : (
                <>
                {step === 1 && <ShowtimeSelector showtimes={movie.showtimes} onSelect={handleShowtimeSelect} />}
                {step >= 2 && selectedShowtime && (
                    <div className="flex flex-col lg:flex-row gap-6 max-w-full">
                        <div className="flex-1 min-w-0">
                            <SeatSelector showtime={selectedShowtime} selectedSeats={selectedSeats} onSeatSelect={updateSeat} onSeatDeselect={deleteSeat} />
                            {step > 1 && <button onClick={() => { setStep(1); setSelectedSeats([]) }} className="mt-4 text-sm text-red-600 hover:underline">Change Showtime</button>}
                        </div>
                        {selectedSeats.length > 0 && !loadingPricing && (
                            <div className="lg:w-80 lg:flex-shrink-0 w-full">
                                <OrderSummary 
                                  seats={selectedSeats} 
                                  onUpdateSeat={updateSeat} 
                                  onDeleteSeat={deleteSeat} 
                                  onSubmit={handleCheckout} 
                                  currentUser={currentUser}
                                  onlineFee={pricing.ONLINE_FEE}
                                  salesTax={pricing.SALES_TAX}
                                />
                            </div>
                        )}
                    </div>
                )}
                </>
            )}
            </div>
        </div>
    </div>
  );
};

export default BookingPage;
