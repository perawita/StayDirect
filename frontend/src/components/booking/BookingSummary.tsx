import React from 'react';
import { Calendar, Users, BedDouble } from 'lucide-react';
import type { BookingDraft } from '../../types';
import { ROOMS } from '../../data/rooms';
import { SITE_CONFIG } from '../../data/siteConfig';
import { calculateNights, formatCurrency, formatDateDisplay } from '../../utils/format';

interface BookingSummaryProps {
  draft: BookingDraft;
  compact?: boolean;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({ draft, compact = false }) => {
  const room = ROOMS.find((r) => r.id === draft.roomId) ?? ROOMS[0];
  const nights = calculateNights(draft.checkIn, draft.checkOut);
  const effectiveNights = nights > 0 ? nights : 1;
  const subtotal = room.pricePerNight * effectiveNights;
  const serviceFee = Math.round(subtotal * SITE_CONFIG.serviceFeeRate);
  const tax = Math.round(subtotal * SITE_CONFIG.taxRate);
  const total = subtotal + serviceFee + tax;

  return (
    <div className="rounded-2xl border border-[#E9E1D2] bg-white p-6 shadow-sm space-y-5">
      <div className="flex items-center gap-4 border-b border-[#E9E1D2] pb-5">
        <img
          src={room.images[0]}
          alt={room.name}
          className="h-20 w-24 rounded-xl object-cover shrink-0 bg-[#E9E1D2]"
        />
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
            {room.category}
          </span>
          <h3 className="font-serif text-xl font-medium text-[#244A3C] leading-snug">
            {room.name}
          </h3>
          <p className="mt-1 text-xs text-[#777D77]">
            {room.bedType} &bull; Maks. {room.capacity} Tamu
          </p>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between text-[#292D2B]">
          <span className="inline-flex items-center gap-2 text-[#777D77]">
            <Calendar className="h-4 w-4 text-[#C5A46D]" />
            Check-in
          </span>
          <span className="font-medium">{formatDateDisplay(draft.checkIn)}</span>
        </div>
        <div className="flex items-center justify-between text-[#292D2B]">
          <span className="inline-flex items-center gap-2 text-[#777D77]">
            <Calendar className="h-4 w-4 text-[#C5A46D]" />
            Check-out
          </span>
          <span className="font-medium">{formatDateDisplay(draft.checkOut)}</span>
        </div>
        <div className="flex items-center justify-between text-[#292D2B]">
          <span className="inline-flex items-center gap-2 text-[#777D77]">
            <BedDouble className="h-4 w-4 text-[#C5A46D]" />
            Durasi Menginap
          </span>
          <span className="font-medium">
            {nights > 0 ? `${nights} Malam` : 'Pilih tanggal valid'}
          </span>
        </div>
        <div className="flex items-center justify-between text-[#292D2B]">
          <span className="inline-flex items-center gap-2 text-[#777D77]">
            <Users className="h-4 w-4 text-[#C5A46D]" />
            Jumlah Tamu
          </span>
          <span className="font-medium">{draft.guests} Tamu</span>
        </div>
      </div>

      {!compact && (
        <div className="border-t border-[#E9E1D2] pt-4 space-y-2.5 text-sm">
          <div className="flex justify-between text-[#777D77]">
            <span>
              {formatCurrency(room.pricePerNight)} × {effectiveNights} malam
            </span>
            <span className="text-[#292D2B]">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#777D77]">
            <span>Biaya Layanan (5%)</span>
            <span className="text-[#292D2B]">{formatCurrency(serviceFee)}</span>
          </div>
          <div className="flex justify-between text-[#777D77]">
            <span>Pajak &amp; Retribusi (11%)</span>
            <span className="text-[#292D2B]">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between border-t border-[#E9E1D2] pt-3 text-base font-semibold text-[#244A3C]">
            <span>Total Estimasi</span>
            <span className="font-serif text-xl">{formatCurrency(total)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
