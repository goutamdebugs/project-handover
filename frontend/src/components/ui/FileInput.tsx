import React, { useRef } from "react";
import { CloseIcon, FolderIcon } from "./Icons";

interface FileInputProps {
  label: string;
  name: string;
  value: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  existing?: boolean;
}

const FileInput: React.FC<FileInputProps> = ({
  label,
  name,
  value,
  onChange,
  accept,
  required,
  hint,
  error,
  existing = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.files?.[0] ?? null);
  };

  const clear = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const openPicker = () => inputRef.current?.click();

  const hasNewFile = !!value;
  const showExisting = existing && !hasNewFile;

  return (
    <div className="w-full">
      <label htmlFor={name} className="block text-sm font-medium text-ink-200 mb-1.5">
        {label} {required && "*"}
      </label>

      <input
        ref={inputRef}
        id={name}
        name={name}
        type="file"
        accept={accept}
        onChange={handlePick}
        className="hidden"
      />

    
      {showExisting && (
        <div
          className={`flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 ${
            error ? "ring-1 ring-red-500/40" : ""
          }`}
        >
          <FolderIcon className="h-4 w-4 text-emerald-400" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-300">✓ Already uploaded</p>
            <p className="text-xs text-ink-400">Select a file to replace it</p>
          </div>
          <button
            type="button"
            onClick={openPicker}
            className="shrink-0 rounded-lg border border-white/[0.08] bg-ink-850 px-3 py-1.5 text-xs font-medium text-ink-200 hover:border-white/[0.16] hover:text-ink-100 transition-colors"
          >
            Replace
          </button>
        </div>
      )}


      {hasNewFile && (
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-ink-850 px-4 py-3">
          <FolderIcon className="h-4 w-4 text-bloom-400" />
          <span className="flex-1 truncate text-sm text-ink-100">{value!.name}</span>
          <button
            type="button"
            onClick={clear}
            className="rounded-lg p-1 text-ink-500 hover:bg-white/[0.06] hover:text-ink-200"
            aria-label="Remove file"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}

  
      {!hasNewFile && !showExisting && (
        <button
          type="button"
          onClick={openPicker}
          className={`flex w-full items-center gap-3 rounded-xl border border-dashed bg-ink-850 px-4 py-3 text-left transition-colors hover:border-white/[0.16] ${
            error ? "border-red-500/50" : "border-white/[0.12]"
          }`}
        >
          <FolderIcon className="h-4 w-4 text-ink-500" />
          <span className="text-sm text-ink-400">Choose file…</span>
        </button>
      )}

      {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-red-400">{error}</p>}
    </div>
  );
};

export default FileInput;