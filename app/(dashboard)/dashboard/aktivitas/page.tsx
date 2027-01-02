"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Jendela } from "@/components/pasar/Jendela";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { KUNCI_AKTIVITAS, bacaAktivitas, type Aktivitas } from "@/lib/data/aktivitas";

const WARNA: Record<Aktivitas["status"], string> = {
  "Menunggu approval": "bg-[#fef3c7] text-[#d97706]",
  Berhasil: "bg-[#dcfce7] text-[#16a34a]",
  Ditolak: "bg-[#fee2e2] text-[#dc2626]",
  Gagal: "bg-[#fee2e2] text-[#dc2626]",
};

function waktu(iso: string) {
  const d = new Date(iso);
  const kemarin = new Date();
  kemarin.setDate(kemarin.getDate() - 1);
  if (d.toDateString() === new Date().toDateString()) return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === kemarin.toDateString()) return "Kemarin";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

const durasi = (ms: number) => (ms < 1000 ? "<1 dtk" : `${Math.round(ms / 1000)} dtk`);

export default function AktivitasPage() {
  const [daftar, setDaftar] = useState<Aktivitas[]>([]);
  const [pilihan, setPilihan] = useState<Aktivitas | null>(null);
  const tutup = useCallback(() => setPilihan(null), []);

  useEffect(() => {
    const muat = () => setDaftar(bacaAktivitas());
    muat();
    const dariTab = (e: StorageEvent) => e.key === KUNCI_AKTIVITAS && muat();
    window.addEventListener("storage", dariTab);
    return () => window.removeEventListener("storage", dariTab);
  }, []);

  return (
    <div className="text-ink lg:mr-[14px]">
      <header className="flex flex-wrap items-start justify-between gap-3 pt-2">
        <div>
          <h1 className="text-[30px] leading-10 font-bold text-shadow-figma">Activity Log</h1>
          <p className="text-sm">Audit eksekusi Anda dan AI agent Nusa Stay. Klik setiap baris eksekusi untuk mengecek detail aktivitasnya.</p>
        </div>
        <div className="flex items-center gap-4">
          <TombolNotifikasi />
          <Link href="/dashboard/approval" className="flex h-[41px] items-center rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark">
            Ke Approval Center
          </Link>
        </div>
      </header>

      <h2 className="mt-8 ml-4 text-base font-bold text-shadow-figma">Daftar Eksekusi</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs">
            <tr className="h-[35px] border-b border-ink bg-white">
              {["Waktu", "Workflow", "Status", "Durasi", "Detail Eksekusi"].map((k) => (
                <th key={k} className="px-4 font-bold">{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daftar.map((a) => (
              <tr key={a.id} onClick={() => setPilihan(a)} className="h-[48px] cursor-pointer border-b border-slate-200 hover:bg-brand-soft">
                <td className="px-4 font-bold">{waktu(a.waktu)}</td>
                <td className="px-4">{a.workflow}</td>
                <td className="px-4">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${WARNA[a.status]}`}>{a.status}</span>
                </td>
                <td className="px-4">{durasi(a.durasi)}</td>
                <td className="px-4">
                  <button type="button" className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white shadow-figma">Check Detail Eksekusi</button>
                </td>
              </tr>
            ))}
            {daftar.length === 0 && (
              <tr className="h-[52px]">
                <td colSpan={5} className="text-center text-muted">Belum ada aktivitas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pilihan && (
        <Jendela judul={`Log ${pilihan.workflow} → ${waktu(pilihan.waktu)}`} tombol="Tutup" onTutup={tutup}>
          <p>Ringkasan eksekusi tanpa kode akses atau data rahasia.</p>
          <div className="mt-3 rounded-[9px] bg-[#f2f8f7] p-3.5">
            <p className="font-bold text-brand-line">{pilihan.status}</p>
            <p className="mt-1 text-slate-600">{pilihan.langkah.join(" → ")}</p>
          </div>
        </Jendela>
      )}
    </div>
  );
}
