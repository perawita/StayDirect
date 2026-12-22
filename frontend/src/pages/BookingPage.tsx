import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Check,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  ShieldCheck,
  Home,
  Loader2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ROOMS } from '../data/rooms';
import { useBooking } from '../hooks/useBooking';
import { useToast } from '../hooks/useToast';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { DatePicker } from '../components/common/DatePicker';
import { GuestSelector } from '../components/common/GuestSelector';
import { FormInput } from '../components/common/FormInput';
import { BookingSummary } from '../components/booking/BookingSummary';
import { PageTransition } from '../components/common/PageTransition';
import {
  calculateNights,
  formatCurrency,
  formatDateDisplay,
  getTodayISO,
} from '../utils/format';

interface GuestFormValues {
  fullName: string;
  email: string;
  whatsapp: string;
  notes: string;
}

const STEPS = [
  { step: 1, label: 'Select Stay' },
  { step: 2, label: 'Guest Information' },
  { step: 3, label: 'Booking Summary' },
  { step: 4, label: 'Confirmation' },
];

export const BookingPage: React.FC = () => {
  const { draft, confirmedBooking, updateDraft, confirmBooking, resetBooking } =
    useBooking();
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);

  const selectedRoom = ROOMS.find((r) => r.id === draft.roomId) ?? ROOMS[0];
  const nights = calculateNights(draft.checkIn, draft.checkOut);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GuestFormValues>({
    defaultValues: {
      fullName: draft.fullName,
      email: draft.email,
      whatsapp: draft.whatsapp,
      notes: draft.notes,
    },
  });

  const handleStep1Next = () => {
    if (!draft.checkIn || !draft.checkOut) {
      showToast({
        type: 'error',
        title: 'Lengkapi tanggal menginap',
        message: 'Silakan pilih tanggal check-in dan check-out terlebih dahulu.',
      });
      return;
    }
    if (nights <= 0) {
      showToast({
        type: 'error',
        title: 'Tanggal tidak valid',
        message: 'Tanggal check-out tidak boleh lebih awal atau sama dengan check-in.',
      });
      return;
    }
    if (draft.guests > selectedRoom.capacity) {
      showToast({
        type: 'error',
        title: 'Kapasitas kamar terlampaui',
        message: `${selectedRoom.name} maksimal untuk ${selectedRoom.capacity} tamu. Silakan pilih unit yang lebih besar atau sesuaikan jumlah tamu.`,
      });
      return;
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onStep2Submit = (data: GuestFormValues) => {
    updateDraft({
      fullName: data.fullName,
      email: data.email,
      whatsapp: data.whatsapp,
      notes: data.notes,
    });
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmReservation = () => {
    setIsConfirming(true);
    setTimeout(() => {
      confirmBooking();
      setIsConfirming(false);
      setCurrentStep(4);
      showToast({
        type: 'success',
        title: 'Reservasi Simulasi Berhasil',
        message: 'Kode booking demo telah diterbitkan.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 650);
  };

  return (
    <PageTransition>
      <section className="bg-[#244A3C] pt-32 pb-14 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'Booking' }]} light />
          <h1 className="font-serif text-3xl sm:text-5xl font-medium">
            Reservasi Villa Gesing Mas
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[#E9E1D2]/90">
            Lengkapi detail menginap Anda dalam beberapa langkah mudah. Proses ini adalah
            simulasi frontend tanpa pembayaran nyata.
          </p>
        </div>
      </section>

      {/* Stepper */}
      <div className="border-b border-[#E9E1D2] bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STEPS.map((item) => {
              const isCompleted = currentStep > item.step;
              const isCurrent = currentStep === item.step;
              return (
                <div
                  key={item.step}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                    isCurrent
                      ? 'border-[#244A3C] bg-[#244A3C]/5'
                      : isCompleted
                        ? 'border-[#C5A46D]/50 bg-[#FAF9F6]'
                        : 'border-[#E9E1D2] bg-white opacity-60'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isCompleted
                        ? 'bg-[#C5A46D] text-[#1A362C]'
                        : isCurrent
                          ? 'bg-[#244A3C] text-[#FAF9F6]'
                          : 'bg-[#E9E1D2] text-[#777D77]'
                    }`}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : item.step}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#777D77]">
                      Step {item.step}
                    </p>
                    <p className="truncate text-xs sm:text-sm font-semibold text-[#244A3C]">
                      {item.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {currentStep < 4 ? (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
              {/* Main Form Area */}
              <div className="lg:col-span-7 xl:col-span-8">
                {/* STEP 1 */}
                {currentStep === 1 && (
                  <div className="rounded-2xl border border-[#E9E1D2] bg-white p-6 sm:p-8 shadow-sm space-y-6">
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                        Step 1 – Select Stay
                      </h2>
                      <p className="mt-1 text-sm text-[#777D77]">
                        Tentukan tanggal menginap, jumlah tamu, dan unit villa pilihan Anda.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <DatePicker
                        label="Tanggal Check-in"
                        value={draft.checkIn}
                        onChange={(val) => updateDraft({ checkIn: val })}
                        min={getTodayISO()}
                      />
                      <DatePicker
                        label="Tanggal Check-out"
                        value={draft.checkOut}
                        onChange={(val) => updateDraft({ checkOut: val })}
                        min={draft.checkIn || getTodayISO()}
                        error={
                          draft.checkIn && draft.checkOut && nights <= 0
                            ? 'Check-out harus setelah tanggal check-in'
                            : undefined
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <GuestSelector
                        label="Jumlah Tamu"
                        value={draft.guests}
                        onChange={(val) => updateDraft({ guests: val })}
                        max={6}
                      />

                      <div className="flex flex-col gap-1.5 w-full">
                        <label
                          htmlFor="booking-room-select"
                          className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#777D77]"
                        >
                          Pilihan Kamar / Unit
                        </label>
                        <div className="relative">
                          <BedDouble className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#244A3C]" />
                          <select
                            id="booking-room-select"
                            value={draft.roomId}
                            onChange={(e) => updateDraft({ roomId: e.target.value })}
                            className="w-full appearance-none rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] pl-10 pr-8 py-2.5 text-sm font-medium text-[#292D2B] focus:border-[#244A3C] focus:outline-none focus:ring-2 focus:ring-[#244A3C]/15"
                          >
                            {ROOMS.map((room) => (
                              <option key={room.id} value={room.id}>
                                {room.name} ({formatCurrency(room.pricePerNight)}/mlm • Maks.{' '}
                                {room.capacity} Tamu)
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-[#E9E1D2]">
                      <button
                        type="button"
                        onClick={handleStep1Next}
                        className="inline-flex items-center gap-2 rounded-full bg-[#244A3C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#1A362C]"
                      >
                        <span>Lanjut ke Data Tamu</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2 */}
                {currentStep === 2 && (
                  <form
                    onSubmit={handleSubmit(onStep2Submit)}
                    className="rounded-2xl border border-[#E9E1D2] bg-white p-6 sm:p-8 shadow-sm space-y-6"
                  >
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                        Step 2 – Guest Information
                      </h2>
                      <p className="mt-1 text-sm text-[#777D77]">
                        Masukkan informasi kontak Anda untuk keperluan konfirmasi reservasi.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <FormInput
                        label="Nama Lengkap"
                        placeholder="Contoh: Budi Santoso"
                        required
                        error={errors.fullName?.message}
                        {...register('fullName', {
                          required: 'Nama lengkap wajib diisi',
                          minLength: {
                            value: 3,
                            message: 'Nama minimal 3 karakter',
                          },
                        })}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormInput
                          label="Alamat Email"
                          type="email"
                          placeholder="nama@email.com"
                          required
                          error={errors.email?.message}
                          {...register('email', {
                            required: 'Email wajib diisi',
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: 'Format email tidak valid',
                            },
                          })}
                        />

                        <FormInput
                          label="Nomor WhatsApp"
                          type="tel"
                          placeholder="0812xxxxxxxx"
                          required
                          error={errors.whatsapp?.message}
                          {...register('whatsapp', {
                            required: 'Nomor WhatsApp wajib diisi',
                            pattern: {
                              value: /^[0-9+\-\s]{9,16}$/,
                              message: 'Masukkan nomor WhatsApp yang valid',
                            },
                          })}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="booking-notes"
                          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292D2B]"
                        >
                          Catatan Tambahan (Opsional)
                        </label>
                        <textarea
                          id="booking-notes"
                          rows={4}
                          placeholder="Contoh: Permintaan early check-in, tempat tidur tambahan, atau alergi makanan..."
                          className="w-full rounded-xl border border-[#E9E1D2] bg-white px-4 py-3 text-sm text-[#292D2B] placeholder:text-[#777D77]/70 focus:border-[#244A3C] focus:outline-none focus:ring-2 focus:ring-[#244A3C]/15"
                          {...register('notes')}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E9E1D2]">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(1)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E9E1D2] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#292D2B] hover:border-[#244A3C]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Kembali</span>
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full bg-[#244A3C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#1A362C]"
                      >
                        <span>Lihat Ringkasan</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </form>
                )}

                {/* STEP 3 */}
                {currentStep === 3 && (
                  <div className="rounded-2xl border border-[#E9E1D2] bg-white p-6 sm:p-8 shadow-sm space-y-6">
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                        Step 3 – Booking Summary
                      </h2>
                      <p className="mt-1 text-sm text-[#777D77]">
                        Periksa kembali detail kamar, tanggal menginap, dan data diri Anda
                        sebelum konfirmasi.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#FAF9F6] border border-[#E9E1D2] p-5 space-y-3 text-sm">
                      <h3 className="font-serif text-lg font-medium text-[#244A3C]">
                        Informasi Tamu
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <span className="text-xs text-[#777D77]">Nama Lengkap</span>
                          <p className="font-medium text-[#292D2B]">{draft.fullName}</p>
                        </div>
                        <div>
                          <span className="text-xs text-[#777D77]">Email</span>
                          <p className="font-medium text-[#292D2B]">{draft.email}</p>
                        </div>
                        <div>
                          <span className="text-xs text-[#777D77]">WhatsApp</span>
                          <p className="font-medium text-[#292D2B]">{draft.whatsapp}</p>
                        </div>
                        {draft.notes && (
                          <div className="sm:col-span-2">
                            <span className="text-xs text-[#777D77]">Catatan</span>
                            <p className="font-medium text-[#292D2B]">{draft.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-[#C5A46D]/40 bg-[#C5A46D]/10 p-4 text-xs sm:text-sm text-[#292D2B]">
                      <ShieldCheck className="h-5 w-5 text-[#244A3C] shrink-0 mt-0.5" />
                      <p>
                        <strong>Mode Simulasi Frontend:</strong> Tidak ada penagihan atau
                        pemrosesan pembayaran sungguhan yang dilakukan.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E9E1D2]">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(2)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E9E1D2] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#292D2B] hover:border-[#244A3C]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Ubah Data Tamu</span>
                      </button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        disabled={isConfirming}
                        onClick={handleConfirmReservation}
                        className="inline-flex items-center gap-2 rounded-full bg-[#244A3C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#1A362C] shadow-md disabled:opacity-75"
                      >
                        {isConfirming ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin text-[#C5A46D]" />
                            <span>Memproses Reservasi...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-[#C5A46D]" />
                            <span>Konfirmasi Reservasi (Demo)</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Summary Column */}
              <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
                <BookingSummary draft={draft} />
              </aside>
            </div>
          ) : (
            /* STEP 4 - CONFIRMATION */
            confirmedBooking && (
              <div className="mx-auto max-w-2xl rounded-3xl border border-[#E9E1D2] bg-white p-8 sm:p-10 shadow-lg text-center space-y-6">
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#244A3C] text-[#C5A46D]"
                >
                  <CheckCircle2 className="h-8 w-8" />
                </motion.div>

                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-[#E9E1D2]/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#244A3C]">
                    {confirmedBooking.status}
                  </span>
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#244A3C]">
                    Reservasi Anda Tercatat
                  </h2>
                  <p className="text-sm text-[#777D77]">
                    Terima kasih, <strong>{confirmedBooking.fullName}</strong>. Berikut
                    adalah ringkasan kode reservasi demo Anda.
                  </p>
                </div>

                <div className="rounded-2xl border border-dashed border-[#C5A46D] bg-[#FAF9F6] p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#777D77]">
                    Kode Booking Demo
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold tracking-wider text-[#244A3C]">
                    {confirmedBooking.bookingCode}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E9E1D2] p-5 text-left text-sm space-y-3">
                  <div className="flex justify-between">
                    <span className="text-[#777D77]">Unit Pilihan</span>
                    <span className="font-semibold text-[#244A3C]">{selectedRoom.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#777D77]">Check-in</span>
                    <span className="font-medium">
                      {formatDateDisplay(confirmedBooking.checkIn)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#777D77]">Check-out</span>
                    <span className="font-medium">
                      {formatDateDisplay(confirmedBooking.checkOut)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#777D77]">Durasi &amp; Tamu</span>
                    <span className="font-medium">
                      {confirmedBooking.nights} Malam &bull; {confirmedBooking.guests} Tamu
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E9E1D2] pt-3 text-base font-semibold text-[#244A3C]">
                    <span>Total Estimasi</span>
                    <span className="font-serif text-xl">
                      {formatCurrency(confirmedBooking.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  <Link
                    to="/"
                    onClick={resetBooking}
                    className="inline-flex items-center gap-2 rounded-full bg-[#244A3C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#1A362C]"
                  >
                    <Home className="h-4 w-4 text-[#C5A46D]" />
                    <span>Kembali ke Homepage</span>
                  </Link>
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </PageTransition>
  );
};
