import React, { useState } from 'react';
import { Movie, Showtime } from '../types';
import { movieApi } from '../services/api';

interface MovieCardProps {
    movie: Movie;
    onBook: () => void;
    onPlayTrailer: () => void;
    onViewDetails: () => void;
    isComingSoon: boolean;
}

const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
};

const MovieCard: React.FC<MovieCardProps> = ({ movie, onBook, onPlayTrailer, onViewDetails, isComingSoon }) => {
  const [datesOpen, setDatesOpen] = useState(false);
  const [showDates, setShowDates] = useState<string[] | null>(null);
  const [showDatesLoading, setShowDatesLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showtimes, setShowtimes] = useState<Showtime[] | null>(null);

  const toggleDates = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (datesOpen) {
      setDatesOpen(false);
      return;
    }
    setDatesOpen(true);
    if (!showDates) {
      setShowDatesLoading(true);
      try {
        const raw: any[] = await movieApi.getShowDates(movie.id);
        const normalizedDates: string[] = (raw || []).map(d => {
          try {
            if (d === null || d === undefined) return '';
            if (typeof d === 'number') return new Date(d).toISOString().split('T')[0];
            if (typeof d === 'string') {
              if (/^[0-9]+$/.test(d)) return new Date(Number(d)).toISOString().split('T')[0];
              const parsed = new Date(d);
              if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
              return d;
            }
            const asString = String(d);
            const parsed = new Date(asString);
            if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
            return asString;
          } catch (e) {
            return String(d);
          }
        }).filter(Boolean as any) as string[];

        // For each date, verify there are showtimes. Keep only dates that return non-empty arrays.
        console.debug('MovieCard: raw showdates', raw, 'normalized:', normalizedDates);
        const checks = await Promise.all(normalizedDates.map(async dt => {
          try {
            const sts: any[] = await movieApi.getShowtimesForDate(movie.id, dt);
            console.debug(`MovieCard: check date ${dt} ->`, sts && sts.length);
            return (sts && sts.length > 0) ? dt : null;
          } catch (e) {
            console.warn(`MovieCard: error checking showtimes for ${dt}`, e);
            return null;
          }
        }));

        const available = checks.filter((x): x is string => Boolean(x));
        // If our per-date checks returned nothing, fall back to showing normalizedDates
        // This helps in cases where the showtimes endpoint returns an unexpected shape or errors.
        if (available.length === 0 && normalizedDates.length > 0) {
          console.warn('MovieCard: no dates passed the showtime check — falling back to normalized dates');
          setShowDates(normalizedDates);
        } else {
          setShowDates(available);
        }
      } catch (err) {
        console.error('Failed to load show dates', err);
        setShowDates([]);
      } finally {
        setShowDatesLoading(false);
      }
    }
  };

  const onSelectDate = async (e: React.MouseEvent, date: string) => {
    e.stopPropagation();
    // normalize to YYYY-MM-DD (robust)
    const normalized = (() => {
      try {
        if (typeof date === 'number') return new Date(date).toISOString().split('T')[0];
        if (/^[0-9]+$/.test(String(date))) return new Date(Number(date)).toISOString().split('T')[0];
        const p = new Date(String(date));
        if (!isNaN(p.getTime())) return p.toISOString().split('T')[0];
        return String(date);
      } catch (err) { return String(date); }
    })();
    setSelectedDate(normalized);
    try {
      // First, prefer local showtimes (from `movie.showtimes`) since booking shows availability there
      const localMatches = (movie.showtimes || []).filter((s: any) => {
        const raw = s.showDate ?? s.show_date ?? s.showdate ?? s.date;
        try {
          if (typeof raw === 'number') return new Date(raw).toISOString().split('T')[0] === normalized;
          if (/^[0-9]+$/.test(String(raw))) return new Date(Number(raw)).toISOString().split('T')[0] === normalized;
          const p = new Date(String(raw));
          if (!isNaN(p.getTime())) return p.toISOString().split('T')[0] === normalized;
        } catch (e) { /* ignore */ }
        return String(raw) === normalized;
      });

      if (localMatches && localMatches.length > 0) {
        const mapped = localMatches.map((s: any) => {
          const raw = s.showDate ?? s.show_date ?? s.showdate ?? s.date;
          let sd = String(raw);
          try {
            if (typeof raw === 'number') sd = new Date(raw).toISOString().split('T')[0];
            else if (/^[0-9]+$/.test(String(raw))) sd = new Date(Number(raw)).toISOString().split('T')[0];
            else {
              const p = new Date(String(raw));
              if (!isNaN(p.getTime())) sd = p.toISOString().split('T')[0];
            }
          } catch (e) { sd = String(raw); }

          const stime = s.showTime ?? s.show_time ?? s.time ?? s.showtime;
          let stimeStr = String(stime || '00:00:00');
          if (/^\d{2}:\d{2}:\d{2}$/.test(stimeStr)) stimeStr = stimeStr.split(':').slice(0,2).join(':');

          return {
            id: s.id?.toString?.() || s.showtime_id?.toString?.() || String(Math.random()),
            showDate: sd,
            showTime: stimeStr,
            theaterNumber: s.theaterNumber || s.theater_number || 1,
            availableSeats: s.availableSeats || s.available_seats || 0,
          } as Showtime;
        });
        setShowtimes(mapped);
        return;
      }

      // If no local matches, fall back to API
      const sts: Showtime[] = await movieApi.getShowtimesForDate(movie.id, normalized);
      // Transform backend style showtimes to frontend Showtime if necessary
      setShowtimes(sts.map((s: any) => {
        let sd = s.showDate ?? s.show_date ?? s.showdate ?? s.date;
        try {
          if (typeof sd === 'number') sd = new Date(sd).toISOString().split('T')[0];
          else if (/^[0-9]+$/.test(String(sd))) sd = new Date(Number(sd)).toISOString().split('T')[0];
          else {
            const p = new Date(String(sd));
            if (!isNaN(p.getTime())) sd = p.toISOString().split('T')[0];
            else sd = String(sd);
          }
        } catch (e) { sd = String(sd); }

        const stime = s.showTime ?? s.show_time ?? s.time ?? s.showtime;
        let stimeStr = String(stime || '00:00:00');
        if (/^\d{2}:\d{2}:\d{2}$/.test(stimeStr)) stimeStr = stimeStr.split(':').slice(0,2).join(':');

        return {
          id: s.id?.toString?.() || s.showtime_id?.toString?.() || String(Math.random()),
          showDate: sd,
          showTime: stimeStr,
          theaterNumber: s.theaterNumber || s.theater_number || 1,
          availableSeats: s.availableSeats || s.available_seats || 0,
        } as Showtime;
      }));
    } catch (err) {
      console.error('Failed to load showtimes for date', err);
      setShowtimes([]);
    }
  };

  const formatYMD = (ymd: string) => {
    try {
      // Format using UTC so local timezone offsets don't shift the date
      return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${ymd}T00:00:00Z`));
    } catch (e) {
      return ymd;
    }
  };

  return (
  <div onClick={onViewDetails} className="bg-gray-900 rounded-lg overflow-hidden shadow-lg transform hover:-translate-y-2 transition-transform duration-300 group cursor-pointer">
    <div className="relative">
      <img src={movie.posterUrl} alt={movie.title} className="w-full h-96 object-cover" />
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-center items-center p-4 space-y-4">
        <button onClick={(e) => { e.stopPropagation(); onPlayTrailer(); }} className="bg-white/20 backdrop-blur-sm text-white font-bold py-2 px-4 rounded-lg hover:bg-white/30 transition duration-300">
          Play Trailer
        </button>
        {!isComingSoon && (
          <button onClick={(e) => { e.stopPropagation(); onBook(); }} className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
            Book Now
          </button>
        )}
      </div>
    </div>
    <div className="p-4">
      <h3 className="font-bold text-lg truncate">{movie.title}</h3>
      <p className="text-sm text-gray-500">{Array.isArray(movie.category) ? movie.category.join(', ') : (movie.category || '')}</p>
      <div className="flex justify-between items-center text-xs text-gray-400 mt-2">
        <span className="border border-gray-600 px-2 py-1 rounded">{movie.rating}</span>
        <span>{formatDuration(movie.durationMinutes)}</span>
      </div>
      <div className="mt-3">
        <button onClick={toggleDates} className="text-sm text-gray-300 hover:text-white underline">{datesOpen ? 'Hide Dates' : 'Show Dates'}</button>
        {datesOpen && (
          <div onClick={(e) => e.stopPropagation()} className="mt-2">
            {showDatesLoading ? (
              <div className="text-sm text-gray-400">Checking available dates...</div>
            ) : showDates === null ? (
              <div className="text-sm text-gray-400">Loading dates...</div>
            ) : showDates.length === 0 ? (
              <div className="text-sm text-gray-400">No show dates</div>
            ) : (
              <div className="flex gap-2 flex-wrap mt-2">
                {showDates.map(d => (
                  <button key={String(d)} onClick={(e) => onSelectDate(e, String(d))} className={`px-2 py-1 text-sm rounded ${selectedDate === String(d) ? 'bg-red-700 text-white' : 'bg-gray-800 text-gray-200'}`}>
                    {formatYMD(String(d))}
                  </button>
                ))}
              </div>
            )}

            {showtimes && selectedDate && (
              <div className="mt-3 text-sm text-gray-200">
                <div className="font-semibold">Showtimes on {formatYMD(selectedDate)}:</div>
                <div className="flex gap-2 flex-wrap mt-2">
                  {showtimes.length === 0 ? <div className="text-gray-400">No showtimes for this date</div> : showtimes.map(st => (
                    <div key={st.id} className="px-2 py-1 bg-gray-800 rounded">{new Date(`${st.showDate}T${st.showTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
);
};

export default MovieCard;
