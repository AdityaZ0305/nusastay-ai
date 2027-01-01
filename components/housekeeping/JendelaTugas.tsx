"use client";

import { useEffect, useState } from "react";
import { tugaskan, type Usulan } from "@/lib/data/housekeeping";
import { IkonTugas } from "./IkonTugas";

/** Jendela "Tugaskan Staf" sesuai desain; isinya otomatis dari sistem */
export function JendelaTugas({ usulan, onTutup }: { usulan: Usulan; onTutup: (disimpan: boolean) => void }) {
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && onTutup(false);
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/20 p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-tugas"
        className="max-h-full w-full max-w-[650px] overflow-y-auto rounded-2xl border border-brand-line bg-white px-8 py-5 text-ink shadow-figma"
      >
        <h2 id="judul-tugas" className="flex items-center gap-2.5 text-[25px] leading-8 font-bold text-shadow-figma">
          <IkonTugas className="size-8" /> Tugaskan Staf
        </h2>
        <p className="mt-3 text-sm text-shadow-figma">Tugaskan staf penginapan Anda dengan jelas.</p>
        <div className="mt-3 rounded-[9px] bg-[#f2f8f7] px-3.5 py-3.5 text-sm text-slate-600">
          <p className="font-bold text-brand-line">
            {usulan.kamar} · {usulan.jadwal}
          </p>
          <p className="mt-1">Penanggung jawab: {usulan.staf}</p>
          <p className="mt-0.5">Pemicu: {usulan.pemicu}</p>
        </div>
        {gagal && <p role="alert" className="mt-2 text-xs text-red-600">Tugas tidak tersimpan. Coba lagi.</p>}
        <div className="mt-4 flex gap-3 pl-3">
          <button
            type="button"
            autoFocus
            onClick={() => (tugaskan(usulan) ? onTutup(true) : setGagal(true))}
            className="h-10 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            Konfirmasi
          </button>
          <button
            type="button"
            onClick={() => onTutup(false)}
            className="h-10 rounded-lg border border-brand-line bg-[#f8fafc] px-3.5 text-sm font-semibold text-brand-line shadow-figma hover:bg-brand-soft"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
