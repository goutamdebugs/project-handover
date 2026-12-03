import React, { forwardRef } from "react";

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className = "", ...rest }, ref) => {
    const textareaId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-ink-200 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          {...rest}
          className={`block w-full min-h-[96px] resize-y rounded-xl border bg-ink-850 px-3.5 py-2.5 text-sm text-ink-100 placeholder:text-ink-500 transition-all focus:outline-none focus:ring-4 focus:ring-bloom-500/15 focus:border-bloom-500/60 ${
            error
              ? "border-red-500/50 focus:ring-red-500/15 focus:border-red-500/70"
              : "border-white/[0.08] hover:border-white/[0.12]"
          } ${className}`}
        />
        {hint && !error && (
          <p className="mt-1.5 text-xs text-ink-500">{hint}</p>
        )}
        {error && (
          <p className="mt-1.5 text-xs font-medium text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
export default Textarea;