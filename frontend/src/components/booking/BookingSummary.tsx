import React from 'react';
import { Users, ShieldCheck } from 'lucide-react';
import type { BookingDraft } from '../../types';
import { ROOMS } from '../../data/rooms';
import { SITE_CONFIG } from '../../data/siteConfig';
import { calculateNights, formatCurrency, formatDateDisplay } from '../../utils/format';

interface BookingExtra {
  label: string;
  price: number;
}

interface BookingSummaryProps {
  draft: BookingDraft;
  compact?: boolean;
  extras?: BookingExtra[];
  action?: React.ReactNode;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  draft,
  compact = false,
  extras = [],
  action,
}) => {
  const room = ROOMS.find((r) => r.id === draft.roomId) ?? ROOMS[0];
  const nights = calculateNights(draft.checkIn, draft.checkOut);
  const effectiveNights = nights > 0 ? nights : 1;
  const roomSubtotal = room.pricePerNight * effectiveNights;
  const extrasTotal = extras.reduce((sum, item) => sum + item.price, 0);
  const subtotal = roomSubtotal + extrasTotal;
  const serviceFee = Math.round(subtotal * SITE_CONFIG.serviceFeeRate);
  const tax = Math.round(subtotal * SITE_CONFIG.taxRate);
  const total = subtotal + serviceFee + tax;

  return (
    <aside className="overflow-hidden rounded-2xl border border-[#D9CEBA] bg-[#FAF9F6] shadow-md">
      {/* Subtle Top Luxury Accent */}
      <div className="h-1 w-full bg-gradient-to-r from-[#244A3C] via-[#C5A46D] to-[#244A3C]" />

      {/* Editorial Folio Header */}
      <div className="bg-white px-5 pt-5 pb-4 border-b border-[#E9E1D2]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#AD8D57]">
              {room.category} &bull; Folio Menginap
            </span>
            <h3 className="mt-1 font-serif text-xl font-medium text-[#244A3C] leading-snug">
              {room.name}
            </h3>
            <p className="mt-1 text-xs text-[#777D77]">
              {room.bedType} &bull; {room.sizeSqm} m²
            </p>
          </div>
          <img
            src={room.images[0]}
            alt={room.name}
            className="h-14 w-14 rounded-full object-cover shrink-0 ring-2 ring-[#E9E1D2] bg-[#E9E1D2]"
          />
        </div>
      </div>

      {/* Stay Timeline (Tanpa Box Bertumpuk) */}
      <div className="px-5 py-4 bg-white border-b border-dashed border-[#D9CEBA]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
              Check-in
            </span>
            <span className="mt-0.5 block text-sm font-semibold text-[#244A3C] tabular-nums">
              {formatDateDisplay(draft.checkIn)}
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center px-2">
            <span className="rounded-full border border-[#C5A46D]/50 bg-[#FAF9F6] px-2.5 py-0.5 text-[10px] font-semibold text-[#244A3C]">
              {nights > 0 ? `${nights} Malam` : '—'}
            </span>
            <div className="mt-1.5 flex w-full items-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#244A3C]" />
              <span className="h-px flex-1 bg-[#D9CEBA]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
            </div>
          </div>

          <div className="text-right">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
              Check-out
            </span>
            <span className="mt-0.5 block text-sm font-semibold text-[#244A3C] tabular-nums">
              {formatDateDisplay(draft.checkOut)}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-[#777D77]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#292D2B]">
            <Users className="h-3.5 w-3.5 text-[#C5A46D]" />
            {draft.guests} Tamu (Maks. {room.capacity})
          </span>
          <span className="inline-flex items-center gap-1 text-[#244A3C] font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C5A46D]" />
            Direct Rate
          </span>
        </div>
      </div>

      {/* Receipt-Style Breakdown */}
      {!compact && (
        <div className="px-5 py-4 space-y-2.5 text-xs sm:text-sm bg-[#FAF9F6]">
          <div className="flex justify-between text-[#777D77]">
            <span>
              {formatCurrency(room.pricePerNight)} × {effectiveNights} malam
            </span>
            <span className="font-medium text-[#292D2B] tabular-nums">
              {formatCurrency(roomSubtotal)}
            </span>
          </div>
          {extras.map((ex) => (
            <div key={ex.label} className="flex justify-between text-[#777D77]">
              <span className="truncate pr-2">{ex.label}</span>
              <span className="font-medium text-[#292D2B] tabular-nums shrink-0">
                {formatCurrency(ex.price)}
              </span>
            </div>
          ))}
          <div className="flex justify-between text-[#777D77]">
            <span>Biaya Layanan (5%) &amp; Pajak (11%)</span>
            <span className="text-[#292D2B] tabular-nums">
              {formatCurrency(serviceFee + tax)}
            </span>
          </div>
        </div>
      )}

      {/* Refined Dark Footer */}
      <div className="border-t-2 border-[#C5A46D] bg-[#1A362C] px-5 py-4 text-[#FAF9F6] space-y-3.5">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
              Total Estimasi
            </span>
            <span className="block whitespace-nowrap text-[11px] text-[#E9E1D2]/80">
              Sudah termasuk pajak
            </span>
          </div>
          <span className="shrink-0 font-serif text-2xl font-semibold text-[#FAF9F6] tabular-nums">
            {formatCurrency(total)}
          </span>
        </div>

        {action && <div>{action}</div>}
      </div>
    </aside>
  );
};
