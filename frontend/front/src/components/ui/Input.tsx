import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full text-left mb-4">
        {label && (
          <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 font-display">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`w-full glass-input rounded-xl text-sm py-2.5 px-4 focus:ring-2 transition duration-200 ${
              icon ? 'pl-11' : ''
            } ${
              error
                ? 'border-red-500/40 focus:ring-red-500/20 focus:border-red-500'
                : 'focus:ring-blue-500/20 focus:border-blue-500'
            } ${className}`}
            {...props}
          />
        </div>
        {error && <span className="block text-xs text-red-400 mt-1.5 font-medium">{error}</span>}
        {!error && helperText && <span className="block text-xs text-slate-500 mt-1.5">{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
