import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BedDouble, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { ROOMS } from '../../data/rooms';
import { useBooking } from '../../hooks/useBooking';
import { useToast } from '../../hooks/useToast';
import { DatePicker } from '../common/DatePicker';
import { GuestSelector } from '../common/GuestSelector';
import { calculateNights, formatCurrency, getTodayISO } from '../../utils/format';

interface BookingWidgetProps {
  variant?: 'horizontal' | 'sidebar';
  fixedRoomId?: string;
}

export const BookingWidget: React.FC<BookingWidgetProps> = ({
  variant = 'horizontal',
  fixedRoomId,
}) => {
  const navigate = useNavigate();
  const { draft, updateDraft } = useBooking();
  const { showToast } = useToast();

  const [checkIn, setCheckIn] = useState(draft.checkIn);
  const [checkOut, setCheckOut] = useState(draft.checkOut);
  const [guests, setGuests] = useState(draft.guests);
  const [roomId, setRoomId] = useState(fixedRoomId || draft.roomId);

  const selectedRoom = ROOMS.find((r) => r.id === (fixedRoomId || roomId)) ?? ROOMS[0];
  const nights = calculateNights(checkIn, checkOut);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || !checkOut || nights <= 0) {
      showToast({
        type: 'error',
        title: 'Tanggal tidak valid',
        message: 'Tanggal check-out harus lebih lambat dari tanggal check-in.',
      });
      return;
    }

    updateDraft({
      checkIn,
      checkOut,
      guests,
      roomId: fixedRoomId || roomId,
    });

    if (variant === 'horizontal') {
      navigate('/booking');
    } else {
      navigate('/booking');
    }
  };

  if (variant === 'sidebar') {
    const estimatedTotal = nights > 0 ? nights * selectedRoom.pricePerNight : selectedRoom.pricePerNight;
    return (
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E9E1D2] bg-white p-6 shadow-lg space-y-5"
      >
        <div className="border-b border-[#E9E1D2] pb-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
            Tarif per Malam
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-serif text-3xl font-semibold text-[#244A3C]">
              {formatCurrency(selectedRoom.pricePerNight)}
            </span>
            <span className="text-sm text-[#777D77]">/ malam</span>
          </div>
        </div>

        <div className="space-y-4">
          <DatePicker
            label="Check-in"
            value={checkIn}
            onChange={setCheckIn}
            min={getTodayISO()}
          />
          <DatePicker
            label="Check-out"
            value={checkOut}
            onChange={setCheckOut}
            min={checkIn || getTodayISO()}
          />
          <GuestSelector
            label="Jumlah Tamu"
            value={guests}
            onChange={setGuests}
            max={selectedRoom.capacity}
          />
        </div>

        {nights > 0 && (
          <div className="rounded-xl bg-[#FAF9F6] border border-[#E9E1D2] p-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#777D77]">
              <span>
                {formatCurrency(selectedRoom.pricePerNight)} × {nights} malam
              </span>
              <span className="font-medium text-[#292D2B]">
                {formatCurrency(estimatedTotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#777D77]">
              Pajak &amp; biaya layanan dihitung pada tahap ringkasan reservasi.
            </p>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#244A3C] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-all hover:bg-[#1A362C] shadow-md"
        >
          <span>Book Now</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-6xl rounded-2xl border border-[#E9E1D2] bg-white/95 backdrop-blur-md p-4 sm:p-6 shadow-2xl"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end">
        <DatePicker
          label="Check-in"
          value={checkIn}
          onChange={setCheckIn}
          min={getTodayISO()}
        />

        <DatePicker
          label="Check-out"
          value={checkOut}
          onChange={setCheckOut}
          min={checkIn || getTodayISO()}
        />

        <GuestSelector label="Guests" value={guests} onChange={setGuests} max={6} />

        <div className="flex flex-col gap-1.5 w-full">
          <label
            htmlFor="hero-room-select"
            className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#777D77]"
          >
            Room / Unit
          </label>
          <div className="relative">
            <BedDouble className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#244A3C]" />
            <select
              id="hero-room-select"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] pl-10 pr-8 py-2.5 text-sm font-medium text-[#292D2B] focus:border-[#244A3C] focus:outline-none focus:ring-2 focus:ring-[#244A3C]/15"
            >
              {ROOMS.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="submit"
          className="flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#244A3C] px-5 text-xs font-semibold uppercase tracking-[0.15em] text-[#FAF9F6] transition-all hover:bg-[#1A362C] shadow-md"
        >
          <Search className="h-4 w-4 text-[#C5A46D]" />
          <span>Search Availability</span>
        </motion.button>
      </div>
    </form>
  );
};
