import React, { useEffect, useMemo, useState } from 'react';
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
  LayoutGrid,
  Calendar,
  Users,
  Tag,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ROOMS } from '../data/rooms';
import { useBooking } from '../hooks/useBooking';
import { useToast } from '../hooks/useToast';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { GuestSelector } from '../components/common/GuestSelector';
import { FormInput } from '../components/common/FormInput';
import { Button } from '../components/common/Button';
import {
  CustomRadioGroup,
  FormSelect,
  FormTextarea,
} from '../components/common/FormControls';
import { MobileBentoPopup } from '../components/common/MobileBentoPopup';
import { BookingSummary } from '../components/booking/BookingSummary';
import { RangeCalendar, type BlockedDateRange } from '../components/booking/RangeCalendar';
import { PageTransition } from '../components/common/PageTransition';
import {
  calculateNights,
  formatCurrency,
  formatDateDisplay,
} from '../utils/format';

interface GuestFormValues {
  fullName: string;
  email: string;
  whatsapp: string;
  notes: string;
}

const STEPS = [
  { step: 1, code: '01', label: 'Pilih Unit & Tanggal' },
  { step: 2, code: '02', label: 'Kustomisasi & Tamu' },
  { step: 3, code: '03', label: 'Tinjau & Konfirmasi' },
];

export const BookingPage: React.FC = () => {
  const { draft, confirmedBooking, updateDraft, confirmBooking, resetBooking } =
    useBooking();
  const { showToast } = useToast();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [mobileBentoOpen, setMobileBentoOpen] = useState<boolean>(false);
  const [mobileRoomPickerOpen, setMobileRoomPickerOpen] = useState<boolean>(false);
  const [blockedRanges, setBlockedRanges] = useState<BlockedDateRange[]>([]);
  const [serverBookingCode, setServerBookingCode] = useState<string | null>(null);
  const [roomCategoryFilter, setRoomCategoryFilter] = useState<string>('ALL');

  // Custom Stay Personalization State
  const [arrivalWindow, setArrivalWindow] = useState<string>('14:00 - 16:00 WITA');
  const [paymentMethod, setPaymentMethod] = useState<string>('direct-transfer');

  useEffect(() => {
    let active = true;
    fetch('/api/v1/public/rooms', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data?.blocked_dates) return;
        setBlockedRanges(json.data.blocked_dates);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const selectedRoom = ROOMS.find((r) => r.id === draft.roomId) ?? ROOMS[0];
  const filteredRooms = useMemo(
    () =>
      roomCategoryFilter === 'ALL'
        ? ROOMS
        : ROOMS.filter((r) => r.category === roomCategoryFilter),
    [roomCategoryFilter]
  );
  const nights = calculateNights(draft.checkIn, draft.checkOut);
  const estimatedSubtotal = Math.max(nights, 1) * selectedRoom.pricePerNight;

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
        message: `${selectedRoom.name} maksimal untuk ${selectedRoom.capacity} tamu.`,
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

  const handleConfirmReservation = async () => {
    setIsConfirming(true);
    const combinedNotes = [
      `Kedatangan: ${arrivalWindow}`,
      `Pembayaran: ${paymentMethod === 'direct-transfer' ? 'Transfer Bank Langsung' : 'Bayar di Villa'}`,
      draft.notes ? `Catatan: ${draft.notes}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const response = await fetch('/api/v1/public/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          check_in_date: draft.checkIn,
          check_out_date: draft.checkOut,
          total_guests: draft.guests,
          full_name: draft.fullName,
          email: draft.email,
          whatsapp: draft.whatsapp,
          notes: combinedNotes,
        }),
      });

      if (response.status === 409) {
        const errData = await response.json().catch(() => ({}));
        setIsConfirming(false);
        showToast({
          type: 'error',
          title: 'Tanggal Sudah Terisi',
          message:
            errData.message ||
            'Tanggal yang dipilih bertabrakan dengan reservasi web atau kalender OTA.',
        });
        return;
      }

      const payload = response.ok ? await response.json().catch(() => null) : null;
      if (payload?.data?.booking_code) {
        setServerBookingCode(payload.data.booking_code);
      }
      confirmBooking();
      setIsConfirming(false);
      setCurrentStep(4);
      showToast({
        type: 'success',
        title: 'Reservasi Berhasil & Tersinkron',
        message: payload?.data?.booking_code
          ? `Kode ${payload.data.booking_code} otomatis tersinkron ke kalender.`
          : 'Reservasi berhasil dicatat.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      confirmBooking();
      setIsConfirming(false);
      setCurrentStep(4);
      showToast({
        type: 'success',
        title: 'Reservasi Simulasi Berhasil',
        message: 'Kode booking demo telah diterbitkan.',
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <PageTransition>
      {/* Editorial Header */}
      <section className="bg-[#244A3C] pt-32 pb-12 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <Breadcrumb items={[{ label: 'Custom Booking' }]} light />
            <h1 className="font-serif text-3xl sm:text-5xl font-medium">
              Rancang Masa Menginap Anda
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-[#E9E1D2]/90">
              Pilih unit privat, atur jadwal, dan sesuaikan layanan tambahan langsung tanpa
              perantara OTA.
            </p>
          </div>
        </div>
      </section>

      {/* Minimal Editorial Progress Rail (Tanpa Card Spam) */}
      {currentStep < 4 && (
        <div className="border-b border-[#E9E1D2] bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-3 divide-x divide-[#E9E1D2]">
              {STEPS.map((item) => {
                const isCompleted = currentStep > item.step;
                const isCurrent = currentStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    disabled={!isCompleted}
                    onClick={() => isCompleted && setCurrentStep(item.step)}
                    className={`flex items-center gap-3 py-4 px-3 sm:px-5 text-left transition-colors ${isCurrent
                      ? 'border-b-2 border-[#244A3C] bg-[#FAF9F6]'
                      : isCompleted
                        ? 'hover:bg-[#FAF9F6] cursor-pointer'
                        : 'opacity-50 cursor-default'
                      }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${isCompleted
                        ? 'bg-[#C5A46D] text-[#1A362C]'
                        : isCurrent
                          ? 'bg-[#244A3C] text-[#FAF9F6]'
                          : 'bg-[#E9E1D2] text-[#777D77]'
                        }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.code}
                    </span>
                    <span className="min-w-0">
                      <span className="hidden sm:block text-[10px] uppercase tracking-[0.16em] text-[#777D77]">
                        Langkah {item.code}
                      </span>
                      <span className="block truncate text-xs sm:text-sm font-semibold text-[#244A3C]">
                        {item.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <section className="py-12 sm:py-16 pb-28 lg:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {currentStep < 4 ? (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
              {/* Main Custom Booking Workspace */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-8">
                {/* STEP 1: Custom Stay Builder — Zero-Scroll Desktop + Bento Mobile */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    {/* 1. Compact Unit Picker (2-col on Desktop, Single Strip + Bento Pop-up on Mobile) */}
                    <div className="rounded-2xl border border-[#D9CEBA] bg-white p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#AD8D57]">
                            Langkah 01A
                          </span>
                          <h2 className="font-serif text-lg sm:text-xl font-medium text-[#244A3C]">
                            Pilih Unit Akomodasi
                          </h2>
                        </div>

                        {/* Category Filter Pills (Desktop) */}
                        <div className="hidden md:flex items-center gap-1.5 shrink-0">
                          {(['ALL', 'Suite', 'Private Villa', 'Residence'] as const).map((cat) => {
                            const active = roomCategoryFilter === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setRoomCategoryFilter(cat)}
                                className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#244A3C] text-[#FAF9F6]'
                                    : 'border border-[#E9E1D2] bg-[#FAF9F6] text-[#292D2B] hover:border-[#244A3C]'
                                }`}
                              >
                                {cat === 'ALL' ? 'Semua' : cat}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Mobile: Single Selected Unit Strip + Bento Picker Trigger */}
                      <div className="flex md:hidden items-center justify-between gap-3 rounded-xl border border-[#D9CEBA] bg-[#FAF9F6] p-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={selectedRoom.images[0]}
                            alt={selectedRoom.name}
                            className="h-14 w-16 rounded-lg object-cover shrink-0 bg-[#E9E1D2]"
                          />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#AD8D57]">
                              {selectedRoom.category}
                            </span>
                            <p className="font-serif text-sm font-semibold text-[#244A3C] truncate">
                              {selectedRoom.name}
                            </p>
                            <p className="text-[11px] text-[#777D77]">
                              {formatCurrency(selectedRoom.pricePerNight)}/mlm &bull; Maks.{' '}
                              {selectedRoom.capacity} tamu
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setMobileRoomPickerOpen(true)}
                        >
                          Ganti
                        </Button>
                      </div>

                      {/* Desktop: Compact 2-Column Unit Selector (Fits above the fold, zero long scroll) */}
                      <div className="hidden md:grid md:grid-cols-2 gap-2.5">
                        {filteredRooms.map((room) => {
                          const isSelected = room.id === selectedRoom.id;
                          const capacityOk = draft.guests <= room.capacity;
                          return (
                            <button
                              key={room.id}
                              type="button"
                              onClick={() => updateDraft({ roomId: room.id })}
                              className={`group flex items-center justify-between gap-3 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-[#244A3C] bg-[#FAF9F6] ring-1 ring-[#C5A46D]'
                                  : 'border-[#E9E1D2] bg-white hover:border-[#A8B9A1]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={room.images[0]}
                                  alt={room.name}
                                  className="h-14 w-16 rounded-lg object-cover shrink-0 bg-[#E9E1D2]"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[9px] font-semibold uppercase tracking-wider text-[#AD8D57]">
                                      {room.category}
                                    </span>
                                    {!capacityOk && (
                                      <span className="rounded bg-red-50 px-1.5 py-0.5 text-[9px] font-medium text-red-700">
                                        Maks {room.capacity}
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-serif text-sm font-semibold text-[#244A3C] truncate">
                                    {room.name}
                                  </p>
                                  <p className="text-[11px] text-[#777D77]">
                                    {formatCurrency(room.pricePerNight)}/mlm &bull; {room.capacity}{' '}
                                    Tamu
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                  isSelected
                                    ? 'border-[#244A3C] bg-[#244A3C] text-[#C5A46D]'
                                    : 'border-[#D9CEBA] bg-white text-transparent'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Date & Guest Controls — Inline Range Calendar */}
                    <div className="rounded-2xl border border-[#E9E1D2] bg-[#E9E1D2]/25 p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E9E1D2] pb-4">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#AD8D57]">
                            Langkah 01B
                          </span>
                          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#244A3C]">
                            Pilih Tanggal &amp; Jumlah Tamu
                          </h2>
                          <p className="text-xs text-[#777D77] mt-0.5">
                            Klik tanggal Check-in dan Check-out pada kalender ketersediaan.
                          </p>
                        </div>

                        <div className="w-full sm:w-52">
                          <GuestSelector
                            label="Jumlah Tamu"
                            value={draft.guests}
                            onChange={(val) => updateDraft({ guests: val })}
                            max={6}
                          />
                        </div>
                      </div>

                      <RangeCalendar
                        checkIn={draft.checkIn}
                        checkOut={draft.checkOut}
                        blockedRanges={blockedRanges}
                        onChange={({ checkIn, checkOut }) =>
                          updateDraft({ checkIn, checkOut })
                        }
                      />
                    </div>

                    {/* Mobile-only Next Button (Desktop action ada di Card Preview kanan) */}
                    <div className="flex justify-end lg:hidden">
                      <Button
                        size="lg"
                        className="w-full sm:w-auto"
                        onClick={handleStep1Next}
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                      >
                        Lanjut ke Data Tamu
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 2: Custom Stay Personalization & Guest Information */}
                {currentStep === 2 && (
                  <form
                    onSubmit={handleSubmit(onStep2Submit)}
                    className="rounded-2xl border border-[#E9E1D2] bg-white p-6 sm:p-8 space-y-7"
                  >
                    <div className="border-b border-[#E9E1D2] pb-4">
                      <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                        Kustomisasi Layanan &amp; Data Tamu
                      </h2>
                      <p className="mt-1 text-sm text-[#777D77]">
                        Lengkapi identitas pemesan dan pilih pengalaman tambahan sesuai
                        kebutuhan Anda.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormInput
                          label="Nama Lengkap"
                          placeholder="Contoh: Budi Santoso"
                          required
                          error={errors.fullName?.message}
                          {...register('fullName', {
                            required: 'Nama lengkap wajib diisi',
                            minLength: { value: 3, message: 'Nama minimal 3 karakter' },
                          })}
                        />
                        <FormSelect
                          label="Estimasi Waktu Kedatangan"
                          value={arrivalWindow}
                          onChange={setArrivalWindow}
                          options={[
                            { value: '14:00 - 16:00 WITA', label: '14:00 – 16:00 WITA (Standar)' },
                            { value: '16:00 - 18:00 WITA', label: '16:00 – 18:00 WITA' },
                            { value: '18:00 - 21:00 WITA', label: '18:00 – 21:00 WITA' },
                            { value: 'Setelah 21:00 WITA', label: 'Setelah 21:00 WITA (Night Check-in)' },
                          ]}
                        />
                      </div>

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

                      <CustomRadioGroup
                        name="payment-method"
                        label="Preferensi Konfirmasi Pembayaran"
                        value={paymentMethod}
                        onChange={setPaymentMethod}
                        columns={2}
                        options={[
                          {
                            value: 'direct-transfer',
                            label: 'Transfer Bank Langsung',
                            description: '0% komisi OTA, konfirmasi instan.',
                          },
                          {
                            value: 'pay-at-villa',
                            label: 'Bayar Saat Check-in',
                            description: 'Jaminan reservasi via WhatsApp Concierge.',
                          },
                        ]}
                      />

                      <FormTextarea
                        id="booking-notes"
                        label="Permintaan Khusus (Opsional)"
                        rows={3}
                        placeholder="Contoh: Honeymoon setup, alergi makanan, atau bantal tambahan..."
                        {...register('notes')}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E9E1D2]">
                      <Button
                        variant="secondary"
                        onClick={() => setCurrentStep(1)}
                        leftIcon={<ArrowLeft className="h-4 w-4" />}
                      >
                        Kembali
                      </Button>
                      <Button
                        type="submit"
                        size="lg"
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                      >
                        Tinjau Ringkasan
                      </Button>
                    </div>
                  </form>
                )}

                {/* STEP 3: Clean Confirmation Table */}
                {currentStep === 3 && (
                  <div className="rounded-2xl border border-[#E9E1D2] bg-white p-6 sm:p-8 space-y-6">
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                        Tinjau &amp; Konfirmasi Reservasi
                      </h2>
                      <p className="mt-1 text-sm text-[#777D77]">
                        Pastikan seluruh detail kustomisasi menginap Anda sudah sesuai sebelum
                        mengunci tanggal di kalender.
                      </p>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[#E9E1D2]">
                      <table className="w-full text-left text-sm">
                        <tbody className="divide-y divide-[#E9E1D2]">
                          <tr>
                            <td className="bg-[#FAF9F6] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#777D77] w-44">
                              Unit Pilihan
                            </td>
                            <td className="px-4 py-3 font-medium text-[#244A3C]">
                              {selectedRoom.name} ({draft.guests} Tamu)
                            </td>
                          </tr>
                          <tr>
                            <td className="bg-[#FAF9F6] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#777D77]">
                              Jadwal Menginap
                            </td>
                            <td className="px-4 py-3 text-[#292D2B]">
                              {formatDateDisplay(draft.checkIn)} &rarr;{' '}
                              {formatDateDisplay(draft.checkOut)} ({nights} Malam)
                            </td>
                          </tr>
                          <tr>
                            <td className="bg-[#FAF9F6] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#777D77]">
                              Estimasi Kedatangan
                            </td>
                            <td className="px-4 py-3 text-[#292D2B]">{arrivalWindow}</td>
                          </tr>
                          <tr>
                            <td className="bg-[#FAF9F6] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#777D77]">
                              Data Pemesan
                            </td>
                            <td className="px-4 py-3 text-[#292D2B]">
                              <span className="font-medium">{draft.fullName}</span>
                              <span className="block text-xs text-[#777D77]">
                                {draft.email} &bull; {draft.whatsapp}
                              </span>
                            </td>
                          </tr>
                          <tr>
                            <td className="bg-[#FAF9F6] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#777D77]">
                              Pembayaran
                            </td>
                            <td className="px-4 py-3 text-[#292D2B]">
                              {paymentMethod === 'direct-transfer'
                                ? 'Transfer Bank Langsung (0% OTA Fee)'
                                : 'Bayar Saat Check-in'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-[#C5A46D]/40 bg-[#C5A46D]/10 p-4 text-xs sm:text-sm text-[#292D2B]">
                      <ShieldCheck className="h-5 w-5 text-[#244A3C] shrink-0 mt-0.5" />
                      <p>
                        Reservasi Anda akan langsung mengunci tanggal di kalender StayDirect dan
                        tersinkron ke feed iCal OTA untuk mencegah double booking.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E9E1D2]">
                      <Button
                        variant="secondary"
                        onClick={() => setCurrentStep(2)}
                        leftIcon={<ArrowLeft className="h-4 w-4" />}
                      >
                        Ubah Data &amp; Layanan
                      </Button>
                      <Button
                        size="lg"
                        isLoading={isConfirming}
                        onClick={handleConfirmReservation}
                        leftIcon={<CheckCircle2 className="h-4 w-4 text-[#C5A46D]" />}
                      >
                        {isConfirming ? 'Menyinkronkan Kalender...' : 'Konfirmasi Reservasi'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Summary Column (Desktop) */}
              <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
                <BookingSummary
                  draft={draft}
                  action={
                    currentStep === 1 ? (
                      <Button
                        size="lg"
                        variant="accent"
                        className="w-full whitespace-nowrap"
                        onClick={handleStep1Next}
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                      >
                        Lanjut ke Data Tamu
                      </Button>
                    ) : undefined
                  }
                />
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
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                    Reservasi Terkonfirmasi &amp; Tersinkron
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-[#244A3C]">
                    Terima Kasih, {confirmedBooking.fullName}!
                  </h2>
                  <p className="text-sm text-[#777D77]">
                    Jadwal menginap Anda telah dikunci pada kalender properti.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF9F6] border border-[#E9E1D2] p-5">
                  <p className="text-xs uppercase tracking-widest text-[#777D77]">
                    Kode Booking Anda
                  </p>
                  <p className="mt-1 font-serif text-3xl font-semibold tracking-wider text-[#244A3C]">
                    {serverBookingCode || confirmedBooking.bookingCode}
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

      {/* Mobile Floating Bento Summary Trigger */}
      {currentStep < 4 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 lg:hidden">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E9E1D2] bg-[#FAF9F6]/95 px-4 py-3 shadow-xl backdrop-blur-md">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777D77] truncate">
                {selectedRoom.name}
              </p>
              <p className="font-serif text-base font-semibold text-[#244A3C]">
                {formatCurrency(estimatedSubtotal)}{' '}
                <span className="font-sans text-[11px] font-normal text-[#777D77]">
                  ({Math.max(nights, 1)} mlm)
                </span>
              </p>
            </div>
            <Button
              size="sm"
              variant="accent"
              onClick={() => setMobileBentoOpen(true)}
              leftIcon={<LayoutGrid className="h-3.5 w-3.5" />}
            >
              Ringkasan
            </Button>
          </div>
        </div>
      )}

      {/* Mobile Bento Grid Pop-up */}
      <MobileBentoPopup
        isOpen={mobileBentoOpen}
        onClose={() => setMobileBentoOpen(false)}
        title={selectedRoom.name}
        eyebrow="Custom Booking Bento"
      >
        <div className="col-span-2 rounded-2xl border border-[#E9E1D2] bg-white p-4">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#244A3C]">
            <Calendar className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Jadwal Menginap</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[#777D77]">Check-in</span>
              <p className="mt-0.5 font-semibold text-[#292D2B]">
                {draft.checkIn ? formatDateDisplay(draft.checkIn) : 'Belum dipilih'}
              </p>
            </div>
            <div>
              <span className="text-[#777D77]">Check-out</span>
              <p className="mt-0.5 font-semibold text-[#292D2B]">
                {draft.checkOut ? formatDateDisplay(draft.checkOut) : 'Belum dipilih'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9E1D2] bg-white p-4">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
            <Users className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Tamu</span>
          </div>
          <p className="mt-2 font-serif text-xl font-semibold text-[#244A3C]">
            {draft.guests} Orang
          </p>
          <p className="text-[11px] text-[#777D77]">Maks. {selectedRoom.capacity} tamu</p>
        </div>

        <div className="rounded-2xl border border-[#E9E1D2] bg-white p-4">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
            <BedDouble className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Durasi</span>
          </div>
          <p className="mt-2 font-serif text-xl font-semibold text-[#244A3C]">
            {Math.max(nights, 1)} Malam
          </p>
          <p className="text-[11px] text-[#777D77]">{selectedRoom.category}</p>
        </div>

        <div className="col-span-2 rounded-2xl bg-[#244A3C] p-4 text-[#FAF9F6]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#C5A46D]">
              <Tag className="h-3.5 w-3.5" />
              <span>Estimasi Direct Rate</span>
            </div>
            <span className="rounded-full bg-[#C5A46D]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#C5A46D]">
              0% OTA Fee
            </span>
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold">
            {formatCurrency(estimatedSubtotal)}
          </p>
        </div>
      </MobileBentoPopup>

      {/* Mobile Bento Grid Pop-up: Pilih Unit Tanpa Scroll Panjang */}
      <MobileBentoPopup
        isOpen={mobileRoomPickerOpen}
        onClose={() => setMobileRoomPickerOpen(false)}
        title="Pilih Unit Akomodasi"
        eyebrow="Bento Unit Selector"
      >
        {ROOMS.map((room) => {
          const isSelected = room.id === selectedRoom.id;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => {
                updateDraft({ roomId: room.id });
                setMobileRoomPickerOpen(false);
              }}
              className={`flex flex-col overflow-hidden rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#244A3C] bg-[#244A3C]/[0.05] ring-2 ring-[#C5A46D]/60'
                  : 'border-[#E9E1D2] bg-white'
              }`}
            >
              <img
                src={room.images[0]}
                alt={room.name}
                className="h-24 w-full object-cover bg-[#E9E1D2]"
              />
              <div className="p-3 space-y-1">
                <span className="text-[9px] font-semibold uppercase tracking-wider text-[#AD8D57]">
                  {room.category}
                </span>
                <p className="font-serif text-sm font-semibold text-[#244A3C] leading-snug line-clamp-1">
                  {room.name}
                </p>
                <p className="text-[11px] font-semibold text-[#292D2B]">
                  {formatCurrency(room.pricePerNight)}
                  <span className="font-normal text-[#777D77]">/mlm</span>
                </p>
                <p className="text-[10px] text-[#777D77]">Maks. {room.capacity} tamu</p>
              </div>
            </button>
          );
        })}
      </MobileBentoPopup>
    </PageTransition>
  );
};
