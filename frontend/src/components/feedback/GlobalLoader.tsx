import React from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

export const GlobalLoader: React.FC = () => {
  const { isLoading } = useSelector((state: RootState) => state.loader);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink-950/70 backdrop-blur-md transition-all duration-300">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/[0.08] bg-ink-900 p-6 shadow-2xl shadow-black/60">
        <div className="relative h-12 w-12">
          <div className="h-12 w-12 rounded-full border-4 border-white/[0.06]" />
          <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-4 border-bloom-400 border-t-transparent animate-spin" />
        </div>

        <p className="text-sm font-semibold tracking-wide text-ink-200">
          Loading, please wait...
        </p>
      </div>
    </div>
  );
};