import React, { createContext, useContext, useEffect, useState } from 'react';
import type { BookingDraft, ConfirmedBooking } from '../types';
import { ROOMS } from '../data/rooms';
import { SITE_CONFIG } from '../data/siteConfig';
import {
  calculateNights,
  generateDemoBookingCode,
  getOffsetDateISO,
} from '../utils/format';

interface BookingContextValue {
  draft: BookingDraft;
  confirmedBooking: ConfirmedBooking | null;
  updateDraft: (partial: Partial<BookingDraft>) => void;
  confirmBooking: () => ConfirmedBooking;
  resetBooking: () => void;
}

const STORAGE_KEY = 'vgm_booking_draft_v1';

const getInitialDraft = (): BookingDraft => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved) as BookingDraft;
    }
  } catch {
    // ignore storage errors
  }
  return {
    checkIn: getOffsetDateISO(1),
    checkOut: getOffsetDateISO(3),
    guests: 2,
    roomId: ROOMS[0].id,
    fullName: '',
    email: '',
    whatsapp: '',
    notes: '',
  };
};

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [draft, setDraft] = useState<BookingDraft>(getInitialDraft);
  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedBooking | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  const updateDraft = (partial: Partial<BookingDraft>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
  };

  const confirmBooking = (): ConfirmedBooking => {
    const selectedRoom = ROOMS.find((r) => r.id === draft.roomId) ?? ROOMS[0];
    const nights = Math.max(1, calculateNights(draft.checkIn, draft.checkOut));
    const subtotal = selectedRoom.pricePerNight * nights;
    const serviceFee = Math.round(subtotal * SITE_CONFIG.serviceFeeRate);
    const tax = Math.round(subtotal * SITE_CONFIG.taxRate);
    const totalPrice = subtotal + serviceFee + tax;

    const confirmed: ConfirmedBooking = {
      ...draft,
      bookingCode: generateDemoBookingCode(),
      createdAt: new Date().toISOString(),
      status: 'Confirmed (Simulated)',
      nights,
      roomPricePerNight: selectedRoom.pricePerNight,
      subtotal,
      serviceFee,
      tax,
      totalPrice,
    };
    setConfirmedBooking(confirmed);
    return confirmed;
  };

  const resetBooking = () => {
    const fresh: BookingDraft = {
      checkIn: getOffsetDateISO(1),
      checkOut: getOffsetDateISO(3),
      guests: 2,
      roomId: ROOMS[0].id,
      fullName: '',
      email: '',
      whatsapp: '',
      notes: '',
    };
    setDraft(fresh);
    setConfirmedBooking(null);
  };

  return (
    <BookingContext.Provider
      value={{ draft, confirmedBooking, updateDraft, confirmBooking, resetBooking }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return ctx;
}
