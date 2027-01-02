"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useTugas } from "@/components/housekeeping/DetailTugas";
import { DetailTugasStaf } from "@/components/staf/DetailTugasStaf";
import { useStaf } from "@/components/staf/useStaf";
import { WARNA_STAF } from "@/components/staf/warna";
import { IkonDaftar } from "@/components/reservasi/icons";
import { hariIni } from "@/lib/tanggal";

export default function TugasPage() {
  const semua = useTugas();
  const { nama } = useStaf();
  const [id, setId] = useState<string | null>(null);
  const [waktu, setWaktu] = useState({ hari: "", tanggal: "" }); // diisi di browser

  useEffect(() => {
    const muat = () =>
      setWaktu({
        hari: hariIni(),
        tanggal: new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      });
    muat();
    const jeda = setInterval(muat, 60_000);
    return () => clearInterval(jeda);
  }, []);
  useLayoutEffect(() => () => setId(null), []);

  // Hanya tugas yang diberikan pemilik kepada staf ini
  const daftar = (semua ?? []).filter((t) => t.staf === nama && (t.tanggal === waktu.hari || t.status !== "Selesai"));
  const pilihan = daftar.find((t) => t.id === id);
  if (pilihan) return <DetailTugasStaf key={pilihan.id} tugas={pilihan} tanggal={waktu.tanggal} onKembali={() => setId(null)} />;

  const jumlah = (s: string) => daftar.filter((t) => t.status === s).length;
  const ringkas = [
    { angka: jumlah("Belum"), label: "Belum dimulai", warna: WARNA_STAF.Belum },
    { angka: jumlah("Proses"), label: "Sedang dikerjakan", warna: WARNA_STAF.Proses },
    { angka: jumlah("Selesai"), label: "Selesai hari ini", warna: WARNA_STAF.Selesai },
  ];

  return (
    <div className="min-h-full rounded-[20px] bg-linear-135 from-brand to-brand-dark px-3 py-7 text-white sm:px-[26px]">
      <h1 className="text-[32px] leading-9 font-bold text-shadow-figma">Daftar Tugas Housekeeping</h1>
      <p className="mt-1 min-h-5 text-sm text-brand-soft">{waktu.tanggal}</p>

      <ul className="mt-6 grid justify-items-center gap-4 sm:grid-cols-3">
        {ringkas.map((r) => (
          <li key={r.label} className="rounded-full border border-white/60 bg-white/15 p-1 shadow-figma">
            <span className="flex size-[174px] flex-col items-center justify-center rounded-full bg-white">
              <span className="text-[64px] leading-[72px] font-bold text-brand-dark text-shadow-figma">{r.angka}</span>
              <span className={`mt-2 rounded-full px-3 py-1 text-[13px] font-bold ${r.warna}`}>{r.label}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-10 rounded-2xl border border-white/50 bg-white/15 p-[7px]">
        <section className="rounded-[14px] bg-white px-4 py-4 text-ink sm:px-6">
          <h2 className="flex items-center gap-2.5 text-[22px] font-bold text-shadow-figma">
            <IkonDaftar className="size-6" /> Daftar Tugas Staff
          </h2>
          <p className="text-sm">Periksa dan mulai mengerjakan tugas staff, lalu tandain selesai jika sudah mengerjakannya.</p>
          {semua && daftar.length === 0 && <p className="mt-3 rounded-[9px] bg-[#f3f7f8] p-4 text-center text-sm text-muted">Belum ada tugas dari pemilik.</p>}
          <ul className="mt-3 space-y-1.5">
            {daftar.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-[9px] bg-[#f3f7f8] px-3.5 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-bold">{t.kamar}</span>
                  <span className="block text-sm">{t.jadwal.replace(".", ":")}&ensp;{t.pemicu}</span>
                </span>
                <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${WARNA_STAF[t.status]}`}>{t.status}</span>
                <button
                  type="button"
                  onClick={() => setId(t.id)}
                  className="h-[41px] min-w-[108px] rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
                >
                  {t.status === "Proses" ? "Lanjutkan" : "Lihat tugas"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
