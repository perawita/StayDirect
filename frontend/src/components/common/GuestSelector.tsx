import React from 'react';
import { Minus, Plus, Users } from 'lucide-react';

interface GuestSelectorProps {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export const GuestSelector: React.FC<GuestSelectorProps> = ({
  label = 'Guests',
  value,
  onChange,
  min = 1,
  max = 8,
}) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#777D77]">
        {label}
      </span>
      <div className="flex min-h-[46px] items-center justify-between rounded-xl border border-[#D9CEBA] bg-white px-3 py-1.5 transition-colors hover:border-[#A8B9A1]">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#292D2B]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF9F6] text-[#C5A46D]">
            <Users className="h-3.5 w-3.5" />
          </span>
          <span className="tabular-nums font-semibold text-[#244A3C]">
            {value} Tamu
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - 1))}
            disabled={value <= min}
            aria-label="Kurangi jumlah tamu"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E1D2] bg-[#FAF9F6] text-[#244A3C] transition-all hover:bg-[#244A3C] hover:text-[#FAF9F6] hover:border-[#244A3C] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChange(Math.min(max, value + 1))}
            disabled={value >= max}
            aria-label="Tambah jumlah tamu"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E1D2] bg-[#FAF9F6] text-[#244A3C] transition-all hover:bg-[#244A3C] hover:text-[#FAF9F6] hover:border-[#244A3C] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
