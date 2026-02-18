import React from 'react';
import { Showtime, Seat, AgeCategory } from '../types';

interface SeatSelectorProps {
  showtime: Showtime;
  selectedSeats: Seat[];
  onSeatSelect: (seatId: string, ageCategory: AgeCategory) => void;
  onSeatDeselect: (seatId: string) => void;
}

const SeatSelector: React.FC<SeatSelectorProps> = ({ showtime, selectedSeats, onSeatSelect, onSeatDeselect }) => {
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
              className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-t-lg ${seatClass} transition text-xs`}
              aria-label={`Seat ${seatId}`}
            />
          </div>
        );
      }
      seats.push(<div key={rowChar} className="flex gap-1 sm:gap-1.5 md:gap-2 justify-center">{row}</div>);
    }
    return seats;
  };

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-4">Select Seats</h2>
      <div className="bg-gray-900/50 p-4 rounded-lg flex flex-col items-center gap-4 overflow-x-auto">
        <div className="w-full max-w-md h-2 bg-white/50 rounded-full mb-6 text-center text-sm flex items-center justify-center relative">
          <span className="absolute text-xs text-white/70">SCREEN</span>
        </div>
        <div className="flex flex-col gap-1 min-w-fit">{renderSeats()}</div>
        <div className="flex flex-wrap gap-3 mt-4 text-xs sm:text-sm justify-center">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-gray-600 rounded"></div>Available</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-red-700 rounded"></div>Selected</div>
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-black border border-gray-700 rounded"></div>Booked</div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelector;
