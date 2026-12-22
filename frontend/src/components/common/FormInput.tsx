import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="flex flex-col gap-1.5 w-full">
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292D2B]"
        >
          {label}
          {props.required && <span className="text-[#C5A46D] ml-1">*</span>}
        </label>
        <input
          id={inputId}
          ref={ref}
          className={`w-full min-h-[46px] rounded-xl border bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#292D2B] placeholder:text-[#777D77]/70 transition-all focus:bg-white focus:outline-none focus:ring-2 ${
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

FormInput.displayName = 'FormInput';
