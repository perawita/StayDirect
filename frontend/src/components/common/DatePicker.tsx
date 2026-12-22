import React from 'react';
import { Calendar } from 'lucide-react';
import { getTodayISO } from '../../utils/format';

interface DatePickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  error?: string;
  id?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  min,
  error,
  id,
}) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#777D77]"
      >
        {label}
      </label>
      <div className="relative">
        <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#244A3C]" />
        <input
          id={inputId}
          type="date"
          value={value}
          min={min || getTodayISO()}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-xl border bg-[#FAF9F6] pl-10 pr-3.5 py-2.5 text-sm font-medium text-[#292D2B] transition-all focus:outline-none focus:ring-2 ${
            error
              ? 'border-red-500 focus:ring-red-200'
              : 'border-[#E9E1D2] focus:border-[#244A3C] focus:ring-[#244A3C]/15'
          }`}
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};
