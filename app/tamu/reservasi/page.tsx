"use client";

import { useEffect, useState } from "react";
import { HeaderTamu } from "@/components/tamu/HeaderTamu";
import { useTamu } from "@/components/tamu/useTamu";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { bacaReservasi, type Reservasi } from "@/lib/data/reservasi";
import { baca } from "@/lib/penyimpanan";
import { formatTanggal } from "@/lib/tanggal";

export default function ReservasiTamuPage() {
  const tamu = useTamu();
  const [daftar, setDaftar] = useState<(Reservasi & { kamar: string })[] | null>(null);

  useEffect(() => {
    if (!tamu) return;
    const kamar = baca(KUNCI_KAMAR, kamarAwal);
    setDaftar(
      bacaReservasi()
        .filter((r) => r.tamuEmail === tamu.email)
        .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
        .map((r) => ({ ...r, kamar: kamar.find((k) => k.id === r.kamarId)?.nama ?? r.kamarId })),
    );
  }, [tamu]);

  if (!tamu) return null;

  return (
    <div className="min-h-dvh bg-[#f8fafc] text-ink">
      <HeaderTamu lengkap />
      <main className="px-3 py-7 sm:px-9">
        <h1 className="text-2xl font-bold text-shadow-figma">Reservasi saya</h1>
        {daftar?.length === 0 && <p className="mt-3 text-sm text-muted">Belum ada reservasi.</p>}
        <ul className="mt-4 space-y-3">
          {daftar?.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-slate-200 bg-white p-4 shadow-sm">
              <span>
                <span className="block text-lg font-bold">{r.kamar}</span>
                <span className="block text-sm">{formatTanggal(r.checkIn)} – {formatTanggal(r.checkOut)} · {r.jumlahTamu} tamu</span>
              </span>
              <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-dark">{r.status}</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
