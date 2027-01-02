"use client";

import { useState } from "react";
import { DetailTugas, useTugas } from "@/components/housekeeping/DetailTugas";
import { CEKLIS } from "@/lib/data/housekeeping";
import { hariIni } from "@/lib/tanggal";

export default function TugasPage() {
  const semua = useTugas();
  const [id, setId] = useState<string | null>(null);
  const daftar = (semua ?? []).filter((t) => t.terkirim && (t.tanggal === hariIni() || t.status !== "Selesai"));
  const pilihan = daftar.find((t) => t.id === id);

  return (
    <main className="mx-auto min-h-dvh max-w-2xl p-4 text-ink">
      <h1 className="text-2xl font-bold">Tugas Staf</h1>
      <div className="mt-4">
        {pilihan ? (
          <DetailTugas key={pilihan.id} tugas={pilihan} peran="staf" onKembali={() => setId(null)} />
        ) : daftar.length === 0 ? (
          <p className="text-sm text-muted">Belum ada tugas yang dikirim pemilik.</p>
        ) : (
          <ul className="space-y-2">
            {daftar.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => setId(t.id)} className="w-full rounded-xl bg-white p-4 text-left shadow-figma">
                  <span className="block font-bold">{t.kamar}</span>
                  <span className="block text-xs text-muted">
                    {t.staf} · {t.jadwal} · {t.status} · {t.centang?.filter(Boolean).length ?? 0}/{CEKLIS.length} dicentang
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
