import React from "react";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
}

const IconButton: React.FC<IconButtonProps> = ({
  label,
  active = false,
  className = "",
  children,
  ...rest
}) => (
  <button
    {...rest}
    aria-label={label}
    title={label}
    className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-300 transition-colors hover:bg-white/[0.06] hover:text-ink-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-bloom-400/50 ${
      active ? "bg-white/[0.08] text-ink-100" : ""
    } ${className}`}
  >
    {children}
  </button>
);

export default IconButton;