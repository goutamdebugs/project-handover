import React, { forwardRef } from "react";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, id, className = "", children, ...rest }, ref) => {
    const selectId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-ink-200 mb-1.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          {...rest}
          className={`block w-full h-11 rounded-xl border bg-ink-850 text-sm text-ink-100 transition-all focus:outline-none focus:ring-4 focus:ring-bloom-500/15 focus:border-bloom-500/60 px-3.5 appearance-none bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%239488a6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='4 6 8 10 12 6'/%3E%3C/svg%3E")] bg-no-repeat bg-[right_1rem_center] pr-10 ${
            error ? "border-red-500/50 focus:ring-red-500/15" : "border-white/[0.08] hover:border-white/[0.12]"
          } ${className}`}
        >
          {children}
        </select>
        {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
        {error && <p className="mt-1.5 text-xs font-medium text-red-400">{error}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;