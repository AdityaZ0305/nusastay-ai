"use client";

import { useId, useState, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; lunak?: boolean };

export function TextField({ label, error, lunak, type = "text", ...props }: Props) {
  const id = useId();
  const [terlihat, setTerlihat] = useState(false);
  const sandi = type === "password";

  return (
    <div>
      <label htmlFor={id} className={`text-[13px] font-bold ${lunak ? "text-shadow-figma" : ""}`}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={sandi && terlihat ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-[42px] w-full rounded-[10px] border bg-white px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40 ${
            error ? "border-red-600" : lunak ? "border-slate-200" : "border-brand-line"
          } ${sandi ? "pr-11" : ""}`}
          {...props}
        />
        {sandi && !!props.value && (
          <button
            type="button"
            onClick={() => setTerlihat((v) => !v)}
            aria-label={terlihat ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            className="absolute inset-y-0 right-3 text-muted hover:text-brand"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {terlihat && <path d="M4 20 20 4" />}
            </svg>
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
