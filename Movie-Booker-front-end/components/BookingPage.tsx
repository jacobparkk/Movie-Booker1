
import React, { useState, useMemo } from 'react';
import { Movie, AppAction, User, AgeCategory, Showtime, Seat, View } from '../types';
import { TICKET_PRICES, ONLINE_BOOKING_FEE, SALES_TAX_RATE } from '../constants';

// Step 1: Showtime Selector
const ShowtimeSelector: React.FC<{ showtimes: Showtime[]; onSelect: (st: Showtime) => void }> = ({ showtimes, onSelect }) => (
  <div>
    <h2 className="text-2xl font-bold mb-4">Select Showtime</h2>
    <div className="flex flex-wrap gap-4">
      {showtimes.map(st => (
        <button
          key={st.id}
          onClick={() => onSelect(st)}
          className="bg-gray-800 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition"
        >
          {new Date(st.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </button>
      ))}
    </div>
  </div>
);

// Step 2: Seat Selector
const SeatSelector: React.FC<{
  showtime: Showtime;
  selectedSeats: Seat[];
  onSeatSelect: (seatId: string, ageCategory: AgeCategory) => void;
  onSeatDeselect: (seatId: string) => void;
}> = ({ showtime, selectedSeats, onSeatSelect, onSeatDeselect }) => {
  const auditoriumLayout = { rows: 8, cols: 12 };

  const renderSeats = () => {
    let seats = [];
    for (let r = 0; r < auditoriumLayout.rows; r++) {
      let row = [];
      const rowChar = String.fromCharCode(65 + r);
      for (let c = 1; c <= auditoriumLayout.cols; c++) {
        const seatId = `${rowChar}${c}`;
        const isBooked = showtime.bookedSeats.includes(seatId);
        const isSelected = selectedSeats.some(s => s.id === seatId);

        let seatClass = 'bg-gray-600 hover:bg-gray-500';
        if (isBooked) seatClass = 'bg-black cursor-not-allowed';
        if (isSelected) seatClass = 'bg-red-700';

        row.push(
          <div key={seatId} className="relative">
            <button
              disabled={isBooked}
              onClick={() => {
                if(isSelected) onSeatDeselect(seatId);
                else onSeatSelect(seatId, AgeCategory.ADULT) // Default to adult
              }}
              className={`w-8 h-8 rounded-t-lg ${seatClass} transition`}
            />
          </div>
        );
      }
      seats.push(<div key={rowChar} className="flex gap-2 justify-center">{row}</div>);
    }
    return seats;
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Select Seats</h2>
      <div className="bg-gray-900/50 p-6 rounded-lg flex flex-col items-center gap-4">
        <div className="w-full h-2 bg-white/50 rounded-full mb-8 text-center text-sm">SCREEN</div>
        <div className="flex flex-col gap-2">{renderSeats()}</div>
        <div className="flex gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-600 rounded"></div>Available</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-700 rounded"></div>Selected</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 bg-black border border-gray-700 rounded"></div>Booked</div>
        </div>
      </div>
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
}> = ({ seats, onUpdateSeat, onDeleteSeat, onSubmit, currentUser }) => {
  const [promoCode, setPromoCode] = useState('');
  const subtotal = useMemo(() => seats.reduce((acc, seat) => acc + seat.price, 0), [seats]);
  const fee = ONLINE_BOOKING_FEE;
  const tax = (subtotal + fee) * SALES_TAX_RATE;
  const total = subtotal + fee + tax;
  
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
                <div className="flex justify-between"><span>Sales Tax ({(SALES_TAX_RATE * 100).toFixed(0)}%)</span><span>${tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-white font-bold text-xl border-t border-gray-700 pt-2 mt-2"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>
            <div className="mt-4">
                <label className="block text-sm font-medium text-gray-400">Promotion Code</label>
                <input type="text" value={promoCode} onChange={e => setPromoCode(e.target.value)} className="w-full p-2 bg-gray-700 rounded mt-1" />
            </div>
            <button
                onClick={() => onSubmit(promoCode)}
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
  
  const handleShowtimeSelect = (st: Showtime) => {
    setSelectedShowtime(st);
    setStep(2);
  };
  
  const updateSeat = (seatId: string, ageCategory: AgeCategory) => {
    const price = TICKET_PRICES[ageCategory];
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
  
  const handleCheckout = (promoCode: string) => {
    if (!currentUser || !selectedShowtime) return;
    const subtotal = selectedSeats.reduce((acc, seat) => acc + seat.price, 0);
    const total = subtotal + ONLINE_BOOKING_FEE + (subtotal + ONLINE_BOOKING_FEE) * SALES_TAX_RATE;
    
    const newBooking = {
      id: `b${Date.now()}`,
      userId: currentUser.id,
      movieId: movie.id,
      showtimeId: selectedShowtime.time,
      seats: selectedSeats,
      totalPrice: total,
      bookingDate: new Date().toISOString(),
    };
    dispatch({ type: 'CONFIRM_BOOKING', payload: newBooking });
  };
  
  const isNowPlaying = new Date(movie.releaseDate) <= new Date();

  return (
    <div className="max-w-7xl mx-auto">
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
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                            <SeatSelector showtime={selectedShowtime} selectedSeats={selectedSeats} onSeatSelect={updateSeat} onSeatDeselect={deleteSeat} />
                            {step > 1 && <button onClick={() => { setStep(1); setSelectedSeats([]) }} className="mt-4 text-sm text-red-600 hover:underline">Change Showtime</button>}
                        </div>
                        {selectedSeats.length > 0 && (
                            <OrderSummary seats={selectedSeats} onUpdateSeat={updateSeat} onDeleteSeat={deleteSeat} onSubmit={handleCheckout} currentUser={currentUser} />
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