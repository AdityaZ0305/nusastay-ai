"use client";

import { useState } from "react";
import type { Usulan } from "@/lib/data/housekeeping";
import { JendelaTugas } from "./JendelaTugas";

/** Baris notifikasi "Tugaskan staf"; diklik langsung membuka jendela penugasan */
export function NotifTugas({ daftar }: { daftar: Usulan[] }) {
  const [pilihan, setPilihan] = useState<Usulan | null>(null);

  return (
    <>
      {daftar.map((u) => (
        <li key={u.id}>
          <button type="button" onClick={() => setPilihan(u)} className="block w-full rounded-lg px-3 py-2 text-left text-[13px] hover:bg-brand-soft">
            <span className="block font-semibold">Tugaskan staf untuk {u.kamar}</span>
            <span className="block text-xs text-muted">Check-out hari ini pukul {u.jadwal}</span>
          </button>
        </li>
      ))}
      {pilihan && (
        <li>
          <JendelaTugas usulan={pilihan} onTutup={() => setPilihan(null)} />
        </li>
      )}
    </>
  );
}
