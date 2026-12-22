import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#244A3C] text-[#FAF9F6] border border-[#244A3C] shadow-sm hover:bg-[#1A362C] hover:border-[#1A362C] hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#244A3C]/30',
  secondary:
    'bg-white text-[#244A3C] border border-[#D9CEBA] hover:border-[#244A3C] hover:bg-[#FAF9F6] hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#244A3C]/20',
  accent:
    'bg-[#C5A46D] text-[#1A362C] border border-[#C5A46D] shadow-sm hover:bg-[#AD8D57] hover:border-[#AD8D57] hover:-translate-y-0.5 active:translate-y-0 focus-visible:ring-[#C5A46D]/35',
  ghost:
    'bg-transparent text-[#292D2B] border border-transparent hover:bg-[#E9E1D2]/50 hover:text-[#244A3C] focus-visible:ring-[#244A3C]/20',
  danger:
    'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 hover:border-red-300 focus-visible:ring-red-200',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-[11px] tracking-[0.12em] gap-1.5',
  md: 'px-5 py-2.5 text-xs tracking-[0.14em] gap-2',
  lg: 'px-6 py-3.5 text-xs tracking-[0.15em] gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center rounded-xl font-semibold uppercase transition-all duration-200 focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
