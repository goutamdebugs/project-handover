import React from "react";

type Variant = "primary" | "secondary" | "bloom" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-ember-500 text-white hover:bg-ember-600 focus-visible:ring-ember-400/50 shadow-lg shadow-ember-500/20",
  secondary: "bg-ocean-500 text-white hover:bg-ocean-400 focus-visible:ring-ocean-400/50",
  bloom: "bg-bloom-500/90 text-white hover:bg-bloom-500 focus-visible:ring-bloom-400/50 shadow-lg shadow-bloom-500/20",
  ghost: "bg-transparent text-ink-300 hover:bg-white/[0.06] hover:text-ink-100 focus-visible:ring-white/20",
  danger: "bg-red-500/90 text-white hover:bg-red-500 focus-visible:ring-red-400/50",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  className = "",
  children,
  disabled,
  ...rest
}) => (
  <button
    {...rest}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight transition-all duration-200 focus:outline-none focus-visible:ring-4 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? "w-full" : ""} ${className}`}
  >
    {loading && (
      <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
    )}
    {children}
  </button>
);

export default Button;