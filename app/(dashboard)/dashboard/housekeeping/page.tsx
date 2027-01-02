"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useState } from "react";
import { IkonBroom, IkonSparkle } from "@/components/dashboard/icons";
import { IkonTugas } from "@/components/housekeeping/IkonTugas";
import { JendelaTugas } from "@/components/housekeeping/JendelaTugas";
import { useHousekeeping } from "@/components/housekeeping/useHousekeeping";
import { Jendela } from "@/components/pasar/Jendela";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import type { Tugas, Usulan } from "@/lib/data/housekeeping";

const WARNA: Record<Tugas["status"], string> = {
  Belum: "bg-[#fef3c7] text-[#d97706]",
  Proses: "bg-[#dbeafe] text-[#2563eb]",
  Selesai: "bg-[#dcfce7] text-[#16a34a]",
};

export default function HousekeepingPage() {
  const { tugas, usulan } = useHousekeeping();
  const [pilihan, setPilihan] = useState<Usulan | null>(null);
  const router = useRouter();
  const [kosong, setKosong] = useState(false);
  const tutup = useCallback(() => {
    setPilihan(null);
    setKosong(false);
  }, []);

  useLayoutEffect(() => tutup, [tutup]);

  return (
    <div className="text-ink lg:mr-[14px]">
      <header className="flex flex-wrap items-start justify-between gap-3 pt-2 lg:mr-[11px]">
        <div>
          <h1 className="flex items-center gap-2.5 text-[30px] leading-10 font-bold text-shadow-figma">
            <IkonBroom className="size-8" /> Housekeeping
          </h1>
          <p className="text-sm text-shadow-figma">Kelola staf penginapan Anda dengan cepat dan efisien dengan Nusa Stay.</p>
        </div>
        <div className="flex items-center gap-[18px] lg:mt-[11px]">
          <TombolNotifikasi />
          <button
            type="button"
            onClick={() => (usulan[0] ? setPilihan(usulan[0]) : setKosong(true))}
            className="h-[41px] rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            Tugaskan Staf
          </button>
        </div>
      </header>

      <div className="mt-6 flex min-h-[42px] items-center gap-3 bg-[#dbeafe] px-4 py-2 text-sm font-bold text-blue-600">
        <IkonSparkle className="size-4 shrink-0" />
        <p>Tugas dibuat otomatis saat reservasi baru masuk. Staf menandai Proses / Selesai dari perangkat mereka.</p>
      </div>

      <section className="mt-9">
        <h2 className="ml-6 flex items-center gap-2 text-base font-bold text-shadow-figma">
          <IkonTugas className="size-5" /> Tugas Staff Hari Ini
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] table-fixed text-left text-sm">
            <thead className="text-xs text-shadow-figma">
              <tr className="h-[35px] border-b border-ink">
                <th className="px-12 font-bold">Kamar</th>
                <th className="px-5 font-bold">Staf</th>
                <th className="px-5 font-bold">Jadwal</th>
                <th className="px-5 font-bold">Pemicu</th>
                <th className="px-5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {tugas.map((t) => (
                <tr key={t.id} onClick={() => router.push(`/dashboard/housekeeping/detail?id=${t.id}`)} className="h-[52px] cursor-pointer border-b border-slate-200 hover:bg-brand-soft">
                  <td className="px-5 font-bold">
                    <Link href={`/dashboard/housekeeping/detail?id=${t.id}`} onClick={(e) => e.stopPropagation()}>{t.kamar}</Link>
                  </td>
                  <td className="px-5">{t.staf.split(" ")[0]}</td>
                  <td className="px-5">{t.jadwal}</td>
                  <td className="px-5">{t.pemicu}</td>
                  <td className="px-3">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] leading-[15px] font-bold ${WARNA[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                </tr>
              ))}
              {tugas.length === 0 && (
                <tr className="h-[52px]">
                  <td colSpan={5} className="text-center text-muted">Belum ada tugas hari ini.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {pilihan && <JendelaTugas usulan={pilihan} onTutup={tutup} />}
      {kosong && (
        <Jendela judul="Belum Ada Tugas Baru" tombol="Tutup" onTutup={tutup}>
          <p>Tidak ada check-out hari ini yang belum ditugaskan.</p>
        </Jendela>
      )}
    </div>
  );
}
