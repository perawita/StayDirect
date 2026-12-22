import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { getTodayISO } from '../../utils/format';
import { LUXURY_EASE } from './MotionPrimitives';

interface BlockedDateRange {
  start_date: string;
  end_date: string;
}

interface DatePickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  error?: string;
  id?: string;
  placeholder?: string;
  blockedRanges?: BlockedDateRange[];
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  min,
  error,
  id,
  placeholder = 'Pilih tanggal',
  blockedRanges = [],
}) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const selectedDate = useMemo(() => {
    if (!value) return null;
    try {
      return startOfDay(parseISO(value));
    } catch {
      return null;
    }
  }, [value]);

  const minDate = useMemo(() => {
    try {
      return startOfDay(parseISO(min || getTodayISO()));
    } catch {
      return startOfDay(parseISO(getTodayISO()));
    }
  }, [min]);

  const [viewMonth, setViewMonth] = useState<Date>(() => selectedDate || minDate);
  const [monthDir, setMonthDir] = useState<number>(1);

  const handleToggle = () => {
    if (!isOpen && selectedDate) {
      setViewMonth(selectedDate);
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [viewMonth]);

  const displayValue = selectedDate
    ? format(selectedDate, 'dd MMM yyyy', { locale: idLocale })
    : placeholder;

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#777D77]"
      >
        {label}
      </label>

      <button
        id={inputId}
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`flex min-h-[46px] w-full items-center gap-2.5 rounded-xl border bg-white px-3 py-1.5 text-left text-sm font-medium transition-all focus:outline-none focus:ring-2 cursor-pointer ${
          error
            ? 'border-red-500 focus:ring-red-200'
            : isOpen
              ? 'border-[#244A3C] ring-2 ring-[#244A3C]/15'
              : 'border-[#D9CEBA] hover:border-[#A8B9A1]'
        } ${selectedDate ? 'text-[#244A3C]' : 'text-[#777D77]'}`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FAF9F6] text-[#C5A46D]">
          <Calendar className="h-3.5 w-3.5" />
        </span>
        <span className="truncate tabular-nums font-semibold">{displayValue}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: LUXURY_EASE }}
            role="dialog"
            aria-label={`Kalender ${label}`}
            className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[#E9E1D2] bg-white p-4 shadow-xl"
          >
            {/* Month Header */}
            <div className="flex items-center justify-between mb-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => {
                  setMonthDir(-1);
                  setViewMonth((m) => subMonths(m, 1));
                }}
                aria-label="Bulan sebelumnya"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E1D2] text-[#244A3C] hover:bg-[#FAF9F6] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </motion.button>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={format(viewMonth, 'yyyy-MM')}
                  initial={{ opacity: 0, x: monthDir * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: monthDir * -14 }}
                  transition={{ duration: 0.2, ease: LUXURY_EASE }}
                  className="font-serif text-sm font-semibold text-[#244A3C]"
                >
                  {format(viewMonth, 'MMMM yyyy', { locale: idLocale })}
                </motion.span>
              </AnimatePresence>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => {
                  setMonthDir(1);
                  setViewMonth((m) => addMonths(m, 1));
                }}
                aria-label="Bulan berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E1D2] text-[#244A3C] hover:bg-[#FAF9F6] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="text-[10px] font-semibold uppercase tracking-wider text-[#777D77] py-1"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Day Grid with Month Slide Animation */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={format(viewMonth, 'yyyy-MM')}
                initial={{ opacity: 0, x: monthDir * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: monthDir * -18 }}
                transition={{ duration: 0.22, ease: LUXURY_EASE }}
                className="grid grid-cols-7 gap-1"
              >
                {calendarDays.map((day) => {
                  const iso = format(day, 'yyyy-MM-dd');
                  const isCurrentMonth = isSameMonth(day, viewMonth);
                  const isBlocked = blockedRanges.some(
                    (r) => iso >= r.start_date && iso < r.end_date
                  );
                  const isDisabled = isBefore(day, minDate) || isBlocked;
                  const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
                  const isToday = isSameDay(day, new Date());

                  return (
                    <motion.button
                      key={day.toISOString()}
                      type="button"
                      disabled={isDisabled}
                      whileHover={!isDisabled ? { scale: 1.1 } : undefined}
                      whileTap={!isDisabled ? { scale: 0.9 } : undefined}
                      title={isBlocked ? 'Tanggal sudah terisi (Web/OTA)' : undefined}
                      onClick={() => {
                        onChange(iso);
                        setIsOpen(false);
                      }}
                      className={`relative flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                        isBlocked
                          ? 'bg-red-50 text-red-400 line-through cursor-not-allowed'
                          : isDisabled
                            ? 'text-[#777D77]/35 cursor-not-allowed'
                            : isSelected
                              ? 'text-[#FAF9F6] font-semibold cursor-pointer'
                              : isCurrentMonth
                                ? 'text-[#292D2B] hover:bg-[#E9E1D2]/50 cursor-pointer'
                                : 'text-[#777D77]/60 hover:bg-[#FAF9F6] cursor-pointer'
                      } ${isToday && !isSelected ? 'ring-1 ring-[#C5A46D]' : ''}`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={`cal-selected-${inputId}`}
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                          className="absolute inset-0 rounded-lg bg-[#244A3C] shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{format(day, 'd')}</span>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
