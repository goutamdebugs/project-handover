import React, { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, id, className = "", ...rest }, ref) => {
    const inputId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-ink-200 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500 pointer-events-none">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            {...rest}
            className={`block w-full h-11 rounded-xl border bg-ink-850 text-sm text-ink-100 placeholder:text-ink-500 transition-all focus:outline-none focus:ring-4 focus:ring-bloom-500/15 focus:border-bloom-500/60 ${
              icon ? "pl-11 pr-3.5" : "px-3.5"
            } ${error ? "border-red-500/50 focus:ring-red-500/15 focus:border-red-500/70" : "border-white/[0.08] hover:border-white/[0.12]"} ${className}`}
          />
        </div>
        {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
        {error && <p className="mt-1.5 text-xs font-medium text-red-400">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;