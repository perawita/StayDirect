import { differenceInCalendarDays, format, parseISO, isValid } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateDisplay(dateStr: string, pattern = 'dd MMM yyyy'): string {
  if (!dateStr) return '-';
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return dateStr;
  return format(parsed, pattern, { locale: idLocale });
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = parseISO(checkIn);
  const end = parseISO(checkOut);
  if (!isValid(start) || !isValid(end)) return 0;
  const diff = differenceInCalendarDays(end, start);
  return diff > 0 ? diff : 0;
}

export function generateDemoBookingCode(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `VGM-${randomDigits}`;
}

export function getTodayISO(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getOffsetDateISO(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return format(date, 'yyyy-MM-dd');
}
