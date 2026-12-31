"use client";

import { useRef } from "react";

export const PANJANG_OTP = 6;

export function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const kotak = useRef<(HTMLInputElement | null)[]>([]);
  const fokus = (i: number) => kotak.current[Math.max(0, Math.min(i, PANJANG_OTP - 1))]?.focus();

  function isi(i: number, teks: string) {
    const angka = teks.replace(/\D/g, "");
    if (!angka) return;
    // Mendukung ketik satu angka maupun tempel 6 angka sekaligus
    const mulai = Math.min(i, value.length);
    const baru = (value.slice(0, mulai) + angka + value.slice(mulai + angka.length)).slice(0, PANJANG_OTP);
    onChange(baru);
    fokus(mulai + angka.length);
  }

  return (
    <div className="flex gap-2 sm:gap-[15px]">
      {Array.from({ length: PANJANG_OTP }, (_, i) => (
        <input
          key={i}
          ref={(el) => { kotak.current[i] = el; }}
          value={value[i] ?? ""}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ke-${i + 1}`}
          onFocus={(e) => e.target.select()}
          onChange={(e) => isi(i, e.target.value)}
          onPaste={(e) => { e.preventDefault(); isi(i, e.clipboardData.getData("text")); }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              e.preventDefault();
              const hapus = value[i] ? i : i - 1;
              if (hapus >= 0) onChange(value.slice(0, hapus) + value.slice(hapus + 1));
              fokus(hapus);
            }
            if (e.key === "ArrowLeft") fokus(i - 1);
            if (e.key === "ArrowRight") fokus(i + 1);
          }}
          className={`h-[67px] w-full max-w-16 min-w-0 rounded-xl border bg-white text-center text-2xl font-bold outline-none focus:ring-2 focus:ring-brand/40 ${
            value[i] ? "border-brand" : "border-slate-200"
          }`}
        />
      ))}
    </div>
  );
}
