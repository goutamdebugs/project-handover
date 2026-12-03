import React from "react";

type Tone = "error" | "success" | "info";

interface AlertProps {
  tone?: Tone;
  title?: string;
  children: React.ReactNode;
}

const toneClasses: Record<Tone, string> = {
  error: "bg-red-500/10 border-red-500/25 text-red-300",
  success: "bg-emerald-500/10 border-emerald-500/25 text-emerald-300",
  info: "bg-ocean-500/10 border-ocean-500/30 text-ocean-200",
};

const Alert: React.FC<AlertProps> = ({ tone = "info", title, children }) => (
  <div className={`rounded-xl border px-4 py-3 text-sm ${toneClasses[tone]}`} role="alert">
    {title && <p className="font-semibold mb-0.5">{title}</p>}
    <div className="opacity-90">{children}</div>
  </div>
);

export default Alert;