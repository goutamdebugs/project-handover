import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className = "", padded = true }) => (
  <div
    className={`rounded-2xl border border-white/[0.06] bg-ink-900 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_20px_40px_-24px_rgba(0,0,0,0.6)] ${
      padded ? "p-6" : ""
    } ${className}`}
  >
    {children}
  </div>
);

export default Card;