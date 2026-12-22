import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormTextarea = React.forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const textareaId = id || label.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label
          htmlFor={textareaId}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292D2B]"
        >
          {label}
          {props.required && <span className="text-[#C5A46D] ml-1">*</span>}
        </label>
        <textarea
          id={textareaId}
          ref={ref}
          className={`w-full rounded-xl border bg-[#FAF9F6] px-4 py-3 text-sm text-[#292D2B] placeholder:text-[#777D77]/70 transition-all focus:bg-white focus:outline-none focus:ring-2 ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
              : 'border-[#D9CEBA] hover:border-[#A8B9A1] focus:border-[#244A3C] focus:ring-[#244A3C]/15'
          } ${className}`}
          {...props}
        />
        {hint && !error && <p className="text-xs text-[#777D77]">{hint}</p>}
        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
      </div>
    );
  }
);
FormTextarea.displayName = 'FormTextarea';

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface FormSelectProps {
  id?: string;
  label?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  leftIcon?: React.ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  surfaceClassName?: string;
}

/**
 * Custom Select / Option Dropdown (tanpa <select> bawaan browser).
 */
export const FormSelect: React.FC<FormSelectProps> = ({
  id,
  label,
  ariaLabel,
  value,
  onChange,
  options,
  leftIcon,
  error,
  required,
  className = '',
  surfaceClassName = 'bg-white',
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292D2B]"
        >
          {label}
          {required && <span className="text-[#C5A46D] ml-1">*</span>}
        </label>
      )}

      <button
        id={selectId}
        type="button"
        aria-label={ariaLabel || label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-left text-sm font-medium text-[#244A3C] transition-all focus:outline-none focus:ring-2 cursor-pointer ${surfaceClassName} ${
          error
            ? 'border-red-500 focus:ring-red-200'
            : isOpen
              ? 'border-[#244A3C] ring-2 ring-[#244A3C]/15'
              : 'border-[#D9CEBA] hover:border-[#A8B9A1]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {leftIcon && <span className="shrink-0 text-[#244A3C]">{leftIcon}</span>}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#777D77] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#244A3C]' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: LUXURY_EASE }}
            role="listbox"
            aria-label={ariaLabel || label}
            className="absolute left-0 top-full z-50 mt-1.5 max-h-64 w-full min-w-[200px] overflow-y-auto rounded-xl border border-[#E9E1D2] bg-white p-1.5 shadow-xl"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#244A3C] text-[#FAF9F6] font-medium'
                        : 'text-[#292D2B] hover:bg-[#E9E1D2]/45 hover:text-[#244A3C]'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span
                          className={`block text-[11px] ${
                            isSelected ? 'text-[#E9E1D2]' : 'text-[#777D77]'
                          }`}
                        >
                          {opt.hint}
                        </span>
                      )}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
};

interface CustomCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  id,
  checked,
  onChange,
  label,
  description,
  disabled = false,
}) => {
  const controlId = id || `chk-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <label
      htmlFor={controlId}
      className={`group flex items-start gap-3 rounded-xl border p-3.5 transition-all cursor-pointer select-none ${
        checked
          ? 'border-[#244A3C] bg-[#244A3C]/[0.04]'
          : 'border-[#E9E1D2] bg-white hover:border-[#A8B9A1]'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input
        id={controlId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
          checked
            ? 'border-[#244A3C] bg-[#244A3C] text-[#FAF9F6]'
            : 'border-[#A8B9A1] bg-[#FAF9F6] text-transparent group-hover:border-[#244A3C]'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-medium text-[#292D2B]">{label}</span>
        {description && (
          <span className="mt-0.5 text-xs text-[#777D77] leading-relaxed">
            {description}
          </span>
        )}
      </span>
    </label>
  );
};

export interface RadioChoice {
  value: string;
  label: string;
  description?: string;
}

interface CustomRadioGroupProps {
  name: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioChoice[];
  columns?: 1 | 2 | 3;
}

export const CustomRadioGroup: React.FC<CustomRadioGroupProps> = ({
  name,
  label,
  value,
  onChange,
  options,
  columns = 1,
}) => {
  const gridCols =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : columns === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1';

  return (
    <div className="flex flex-col gap-2 w-full">
      {label && (
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292D2B]">
          {label}
        </span>
      )}
      <div className={`grid gap-2.5 ${gridCols}`} role="radiogroup" aria-label={label || name}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`group flex items-start gap-3 rounded-xl border p-3.5 transition-all cursor-pointer select-none ${
                isSelected
                  ? 'border-[#244A3C] bg-[#244A3C]/[0.04]'
                  : 'border-[#E9E1D2] bg-white hover:border-[#A8B9A1]'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={isSelected}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                  isSelected
                    ? 'border-[#244A3C] bg-[#FAF9F6]'
                    : 'border-[#A8B9A1] bg-[#FAF9F6] group-hover:border-[#244A3C]'
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full transition-transform duration-200 ${
                    isSelected ? 'scale-100 bg-[#C5A46D]' : 'scale-0 bg-transparent'
                  }`}
                />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-[#292D2B]">{opt.label}</span>
                {opt.description && (
                  <span className="mt-0.5 text-xs text-[#777D77] leading-relaxed">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
};
