"use client";

import { useId } from "react";

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label text-[13px]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        className="input"
        value={value}
        dir={value ? "auto" : undefined}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Area({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label text-[13px]">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        className="input resize-y leading-relaxed"
        value={value}
        dir={value ? "auto" : undefined}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function IconBtn({
  label,
  onClick,
  children,
  disabled,
  danger,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
        danger ? "hover:bg-[#FBE9E7] hover:text-[#B42318]" : "hover:bg-fresh-50 hover:text-forest"
      }`}
    >
      {children}
    </button>
  );
}

export function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const next = arr.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
