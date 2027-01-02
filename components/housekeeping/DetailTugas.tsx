"use client";

import { useEffect, useState } from "react";
import { ACARA_TUGAS, CEKLIS, bacaTugas, ubahTugas, type Tugas } from "@/lib/data/housekeeping";

const WARNA: Record<Tugas["status"], string> = {
  Belum: "bg-[#fef3c7] text-[#d97706]",
  Proses: "bg-[#dbeafe] text-[#2563eb]",
  Selesai: "bg-[#dcfce7] text-[#16a34a]",
};

/** Semua tugas, diperbarui saat diubah di halaman atau tab lain (browser yang sama) */
export function useTugas() {
  const [tugas, setTugas] = useState<Tugas[] | null>(null);
  useEffect(() => {
    const muat = () => setTugas(bacaTugas());
    muat();
    window.addEventListener(ACARA_TUGAS, muat);
    window.addEventListener("storage", muat);
    return () => {
      window.removeEventListener(ACARA_TUGAS, muat);
      window.removeEventListener("storage", muat);
    };
  }, []);
  return tugas;
}

type Props = { tugas: Tugas; peran: "pemilik" | "staf"; onKembali: () => void };

export function DetailTugas({ tugas: t, peran, onKembali }: Props) {
  const staf = peran === "staf";
  const [teks, setTeks] = useState((staf ? t.catatan : t.pesan) ?? "");
  const [info, setInfo] = useState("");
  const centang = CEKLIS.map((_, i) => !!t.centang?.[i]);
  const selesai = t.status === "Selesai";

  const simpan = (isi: Partial<Tugas>, pesanSukses = "") =>
    setInfo(ubahTugas(t.id, isi) ? pesanSukses : "Gagal menyimpan. Coba lagi.");

  function ubahCentang(i: number) {
    const baru = centang.map((c, j) => (j === i ? !c : c));
    simpan({ centang: baru, status: baru.some(Boolean) ? "Proses" : "Belum" });
  }

  const tombol = "h-10 rounded-lg px-4 text-sm font-semibold shadow-figma";

  return (
    <div className="rounded-2xl bg-white p-5 text-ink shadow-figma">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-brand">PEMBERSIHAN KAMAR</p>
          <h2 className="text-2xl font-bold">{t.kamar}</h2>
          <p className="text-xs text-muted">Staf: {t.staf} · {t.jadwal}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${WARNA[t.status]}`}>{t.status}</span>
      </div>

      <h3 className="mt-4 text-sm font-bold">Checklist kebersihan ({centang.filter(Boolean).length}/{CEKLIS.length})</h3>
      <ul className="mt-1 text-sm">
        {CEKLIS.map((c, i) => (
          <li key={c}>
            <label className="flex items-start gap-2 py-1.5">
              <input type="checkbox" checked={centang[i]} disabled={!staf || selesai} onChange={() => ubahCentang(i)} className="mt-0.5 size-4 accent-[#0f766e]" />
              {c}
            </label>
          </li>
        ))}
      </ul>

      {staf ? (
        <p className="mt-3 rounded-lg bg-[#f8fafc] p-3 text-sm">
          <span className="block font-bold">Pesan dari pemilik</span>
          {t.pesan || "Laporkan barang tertinggal atau kerusakan kepada resepsionis sebelum menutup tugas."}
        </p>
      ) : (
        <p className="mt-3 rounded-lg bg-[#f8fafc] p-3 text-sm whitespace-pre-wrap">
          <span className="block font-bold">Catatan dari staf</span>
          {t.catatan || "Belum ada catatan."}
        </p>
      )}

      <label className="mt-3 block text-sm font-bold">
        {staf ? "Catatan untuk pemilik" : "Pesan untuk staf"}
        <textarea rows={3} value={teks} onChange={(e) => setTeks(e.target.value)} className="mt-1 block w-full rounded-lg border border-brand-line bg-[#f2f8f7] p-3 font-normal" />
      </label>
      {info && <p role="status" className="mt-2 text-sm text-brand">{info}</p>}

      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => (staf ? simpan({ catatan: teks.trim() }, "Catatan terkirim ke pemilik.") : simpan({ pesan: teks.trim(), terkirim: true }, "Tugas terkirim ke halaman staf."))}
          className={`${tombol} bg-brand text-white`}
        >
          {staf ? "Kirim Catatan" : t.terkirim ? "Kirim Ulang" : "Kirim Tugas"}
        </button>
        {!selesai && (
          <button type="button" onClick={() => simpan(staf ? { status: "Selesai", catatan: teks.trim() } : { status: "Selesai" }, "Tugas ditandai selesai.")} className={`${tombol} bg-[#16a34a] text-white`}>
            Tandai Selesai
          </button>
        )}
        <button type="button" onClick={onKembali} className={`${tombol} border border-[#2563eb] text-[#2563eb]`}>Kembali</button>
      </div>
    </div>
  );
}
