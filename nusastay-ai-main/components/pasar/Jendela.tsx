"use client";

import { useEffect, useId, type ReactNode } from "react";

type Props = { judul: string; ikon?: ReactNode; tombol: string; onTutup: () => void; children: ReactNode; onTombol?: () => void };

/** Jendela notifikasi kecil sesuai desain */
export function Jendela({ judul, ikon, tombol, onTutup, children, onTombol }: Props) {
  const id = useId();

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/20 p-3" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="max-h-full w-full max-w-[470px] overflow-y-auto rounded-2xl border border-brand-line bg-white px-6 py-4 shadow-figma"
      >
        <h2 id={id} className="flex items-center gap-2 text-[25px] leading-8 font-bold text-shadow-figma">
          {judul} {ikon}
        </h2>
        <div className="mt-1.5 text-sm">{children}</div>
        <div className="mt-3 flex gap-3">
          <button
            type="button"
            autoFocus={!onTombol}
            onClick={onTombol ?? onTutup}
            className="h-10 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            {tombol}
          </button>
          {onTombol && (
            <button
              type="button"
              autoFocus
              onClick={onTutup}
              className="h-10 rounded-lg border border-brand-line px-4 text-sm font-semibold text-muted shadow-figma hover:bg-brand-soft"
            >
              Batal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
