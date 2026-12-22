import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { getTodayISO, formatDateDisplay } from '../../utils/format';
import { LUXURY_EASE } from '../common/MotionPrimitives';

export type CalendarBlockStatus = 'checked_in' | 'paid' | 'unpaid' | 'ota';

export interface BlockedDateRange {
  start_date: string;
  end_date: string;
  calendar_status?: CalendarBlockStatus;
}

interface RangeCalendarProps {
  checkIn: string;
  checkOut: string;
  onChange: (range: { checkIn: string; checkOut: string }) => void;
  blockedRanges?: BlockedDateRange[];
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export const RangeCalendar: React.FC<RangeCalendarProps> = ({
  checkIn,
  checkOut,
  onChange,
  blockedRanges = [],
}) => {
  const todayIso = useMemo(() => getTodayISO(), []);
  const minDate = useMemo(() => startOfDay(parseISO(todayIso)), [todayIso]);

  const [viewMonth, setViewMonth] = useState<Date>(() => {
    if (checkIn) {
      try {
        return startOfMonth(parseISO(checkIn));
      } catch {
        return startOfMonth(minDate);
      }
    }
    return startOfMonth(minDate);
  });
  const [monthDir, setMonthDir] = useState<number>(1);
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const [rangeWarning, setRangeWarning] = useState<string | null>(null);

  const getBlockedStatus = (iso: string): CalendarBlockStatus | null => {
    const matches = blockedRanges.filter((r) => iso >= r.start_date && iso < r.end_date);
    if (matches.length === 0) return null;
    if (matches.some((m) => m.calendar_status === 'checked_in')) return 'checked_in';
    if (matches.some((m) => m.calendar_status === 'paid')) return 'paid';
    if (matches.some((m) => m.calendar_status === 'unpaid')) return 'unpaid';
    return 'ota';
  };

  const hasBlockedBetween = (startIso: string, endIso: string): boolean => {
    return blockedRanges.some(
      (r) => r.start_date < endIso && r.end_date > startIso
    );
  };

  const handleDayClick = (iso: string) => {
    setRangeWarning(null);

    // Mulai pilih Check-in baru jika belum ada checkIn, sudah lengkap, atau klik <= checkIn
    if (!checkIn || (checkIn && checkOut) || iso <= checkIn) {
      onChange({ checkIn: iso, checkOut: '' });
      return;
    }

    // Cek apakah rentang melewati tanggal yang sudah dipesan
    if (hasBlockedBetween(checkIn, iso)) {
      setRangeWarning(
        'Rentang melewati tanggal yang sudah dipesan. Silakan pilih tanggal check-in baru.'
      );
      onChange({ checkIn: iso, checkOut: '' });
      return;
    }

    onChange({ checkIn, checkOut: iso });
  };

  const effectiveEnd = checkOut || (checkIn && hoverIso && hoverIso > checkIn ? hoverIso : '');

  const renderMonthGrid = (monthDate: Date, isSecondMonth = false) => {
    const start = startOfWeek(startOfMonth(monthDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(monthDate), { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start, end });

    return (
      <div className={isSecondMonth ? 'hidden md:block' : 'block'}>
        <div className="mb-3 text-center">
          <span className="font-serif text-base font-semibold text-[#244A3C]">
            {format(monthDate, 'MMMM yyyy', { locale: idLocale })}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="py-1 text-[10px] font-semibold uppercase tracking-wider text-[#777D77]"
            >
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1">
          {days.map((day) => {
            const iso = format(day, 'yyyy-MM-dd');
            const isCurrentMonth = isSameMonth(day, monthDate);
            if (!isCurrentMonth) {
              return <span key={iso} className="h-9 w-full" aria-hidden="true" />;
            }

            const blockedStatus = getBlockedStatus(iso);
            const isBlocked = blockedStatus !== null;
            const isPast = isBefore(day, minDate);
            const isDisabled = isPast || isBlocked;

            const statusMeta: Record<
              CalendarBlockStatus,
              { cell: string; dot: string; label: string }
            > = {
              checked_in: {
                cell: 'bg-sky-50 text-sky-700 border border-sky-200 cursor-not-allowed rounded-lg',
                dot: 'bg-sky-600',
                label: 'Sedang Terisi (Check-in)',
              },
              paid: {
                cell: 'bg-red-50 text-red-700 border border-red-200 cursor-not-allowed rounded-lg',
                dot: 'bg-red-600',
                label: 'Sudah Dipesan & Dibayar',
              },
              unpaid: {
                cell: 'bg-amber-50 text-amber-800 border border-amber-200 cursor-not-allowed rounded-lg',
                dot: 'bg-amber-500',
                label: 'Booking (Belum Dibayar)',
              },
              ota: {
                cell: 'bg-stone-100 text-stone-500 line-through border border-stone-200 cursor-not-allowed rounded-lg',
                dot: 'bg-stone-500',
                label: 'Sudah Dipesan (OTA)',
              },
            };

            const isCheckIn = checkIn === iso;
            const isCheckOut = checkOut === iso;
            const isEndpoint = isCheckIn || isCheckOut;
            const isInRange =
              Boolean(checkIn && effectiveEnd) &&
              iso > checkIn &&
              iso < effectiveEnd &&
              !isBlocked;
            const isHoverEnd = !checkOut && hoverIso === iso && Boolean(checkIn && iso > checkIn);
            const isToday = iso === todayIso;

            return (
              <motion.button
                key={iso}
                type="button"
                disabled={isDisabled}
                whileHover={!isDisabled ? { scale: 1.08 } : undefined}
                whileTap={!isDisabled ? { scale: 0.92 } : undefined}
                onMouseEnter={() => {
                  if (!isDisabled && checkIn && !checkOut) {
                    setHoverIso(iso);
                  }
                }}
                onMouseLeave={() => setHoverIso(null)}
                onClick={() => handleDayClick(iso)}
                title={blockedStatus ? statusMeta[blockedStatus].label : undefined}
                className={`relative flex h-9 w-full items-center justify-center text-xs font-medium transition-colors ${
                  blockedStatus
                    ? statusMeta[blockedStatus].cell
                    : isPast
                      ? 'text-[#777D77]/35 cursor-not-allowed'
                      : isEndpoint
                        ? 'text-[#FAF9F6] font-semibold cursor-pointer'
                        : isInRange || isHoverEnd
                          ? 'bg-[#E9E1D2]/70 text-[#244A3C] font-semibold cursor-pointer'
                          : isCurrentMonth
                            ? 'text-[#292D2B] hover:bg-[#FAF9F6] rounded-lg cursor-pointer'
                            : 'text-[#777D77]/45 hover:bg-[#FAF9F6] rounded-lg cursor-pointer'
                } ${isCheckIn && effectiveEnd ? 'rounded-l-lg' : ''} ${
                  isCheckOut ? 'rounded-r-lg' : ''
                } ${isToday && !isEndpoint ? 'ring-1 ring-inset ring-[#C5A46D] rounded-lg' : ''}`}
              >
                {blockedStatus && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-1 right-1 h-1.5 w-1.5 rounded-full ${statusMeta[blockedStatus].dot}`}
                  />
                )}
                {isEndpoint && (
                  <motion.span
                    layoutId={isCheckIn ? 'cal-range-start' : 'cal-range-end'}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0.5 rounded-lg bg-[#244A3C] shadow-sm"
                  />
                )}
                <span className="relative z-10 tabular-nums">{format(day, 'd')}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Status & Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9CEBA] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF9F6] text-[#C5A46D]">
              <Calendar className="h-3.5 w-3.5" />
            </span>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
                Check-in
              </span>
              <span className="font-semibold text-[#244A3C]">
                {checkIn ? formatDateDisplay(checkIn) : 'Pilih tanggal'}
              </span>
            </div>
          </div>

          <span className="text-[#D9CEBA]">&rarr;</span>

          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777D77]">
              Check-out
            </span>
            <span className="font-semibold text-[#244A3C]">
              {checkOut
                ? formatDateDisplay(checkOut)
                : checkIn
                  ? 'Pilih tanggal selesai'
                  : '—'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {(checkIn || checkOut) && (
            <button
              type="button"
              onClick={() => {
                setRangeWarning(null);
                onChange({ checkIn: '', checkOut: '' });
              }}
              title="Reset tanggal"
              className="mr-1 inline-flex items-center gap-1 rounded-lg border border-[#E9E1D2] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] font-medium text-[#777D77] hover:text-[#244A3C] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => {
              setMonthDir(-1);
              setViewMonth((m) => subMonths(m, 1));
            }}
            aria-label="Bulan sebelumnya"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9CEBA] bg-[#FAF9F6] text-[#244A3C] hover:bg-[#244A3C] hover:text-[#FAF9F6] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => {
              setMonthDir(1);
              setViewMonth((m) => addMonths(m, 1));
            }}
            aria-label="Bulan berikutnya"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D9CEBA] bg-[#FAF9F6] text-[#244A3C] hover:bg-[#244A3C] hover:text-[#FAF9F6] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </div>

      {/* Warning if range crossed blocked dates */}
      {rangeWarning && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {rangeWarning}
        </p>
      )}

      {/* Animated Dual-Month Calendar Grid */}
      <div className="rounded-xl border border-[#D9CEBA] bg-white p-4 sm:p-5 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={format(viewMonth, 'yyyy-MM')}
            initial={{ opacity: 0, x: monthDir * 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: monthDir * -22 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {renderMonthGrid(viewMonth, false)}
            {renderMonthGrid(addMonths(viewMonth, 1), true)}
          </motion.div>
        </AnimatePresence>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-[#E9E1D2] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#777D77]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-[#D9CEBA] bg-white" />
              Tersedia
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#244A3C]" />
              Dipilih
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-amber-300 bg-amber-100" />
              Belum Dibayar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-red-300 bg-red-100" />
              Sudah Dibayar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-sky-300 bg-sky-100" />
              Sedang Terisi (Check-in)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-stone-300 bg-stone-200" />
              OTA / Terblokir
            </span>
          </div>
          <span className="text-[11px] text-[#AD8D57] font-medium">
            {!checkIn
              ? 'Klik tanggal untuk Check-in'
              : !checkOut
                ? 'Klik tanggal berikutnya untuk Check-out'
                : 'Klik tanggal lain untuk mengubah jadwal'}
          </span>
        </div>
      </div>
    </div>
  );
};
