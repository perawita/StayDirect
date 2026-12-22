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
      <div className="flex items-center justify-between rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] px-3.5 py-2">
        <div className="flex items-center gap-2 text-sm font-medium text-[#292D2B]">
          <Users className="h-4 w-4 text-[#244A3C]" />
          <span>
            {value} {value === 1 ? 'Tamu' : 'Tamu'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - 1))}
            disabled={value <= min}
            aria-label="Kurangi jumlah tamu"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E1D2] bg-white text-[#244A3C] transition-colors hover:bg-[#E9E1D2]/50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChange(Math.min(max, value + 1))}
            disabled={value >= max}
            aria-label="Tambah jumlah tamu"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E9E1D2] bg-white text-[#244A3C] transition-colors hover:bg-[#E9E1D2]/50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
