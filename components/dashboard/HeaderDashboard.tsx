"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useHousekeeping } from "@/components/housekeeping/useHousekeeping";
import { pemilik } from "@/lib/data/dashboard";
import { IkonBell, IkonSparkle } from "./icons";
import { useRingkasan } from "./useRingkasan";

export function HeaderDashboard() {
  const [notifBuka, setNotifBuka] = useState(false);
  // Tanggal dan salam dihitung di browser, supaya mengikuti waktu pengguna
  const [waktu, setWaktu] = useState({ salam: "Halo", tanggal: "" });

  useEffect(() => {
    const kini = new Date();
    const jam = kini.getHours();
    const salam = jam < 11 ? "Selamat Pagi" : jam < 15 ? "Selamat Siang" : jam < 18 ? "Selamat Sore" : "Selamat Malam";
    const tanggal = kini.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    setWaktu({ salam, tanggal });
  }, []);

  const approval = useRingkasan()?.approval ?? [];
  const jumlah = approval.length;
  const perlu = useHousekeeping().usulan.filter((u) => u.jatuhTempo);

  return (
    <header>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex h-[25px] items-center gap-2 rounded-full bg-white/18 px-2.5 text-xs font-semibold">
            <IkonSparkle className="size-3" /> Agen AI Nusa Stay aktif
          </p>
          <h1 className="mt-[18px] text-[30px] leading-9 font-bold text-shadow-figma">Dashboard Owner</h1>
          <p className="min-h-5 text-sm font-semibold text-shadow-figma">
            {waktu.tanggal && `${waktu.tanggal}, ${pemilik.kota}`}
          </p>
        </div>

        <div className="relative flex items-center gap-5 lg:mt-[68px] lg:mr-[18px]">
          <span className="text-2xl font-bold text-shadow-figma">Notifikasi</span>
          <button
            type="button"
            onClick={() => setNotifBuka((v) => !v)}
            aria-label={`Notifikasi, ${jumlah + perlu.length} menunggu`}
            aria-expanded={notifBuka}
            className="grid size-10 place-items-center rounded-full border border-slate-200 bg-brand shadow-figma hover:brightness-110"
          >
            <IkonBell className="size-[18px]" />
          </button>
          {notifBuka && (
            <ul className="absolute top-full right-0 z-20 mt-2 w-72 rounded-xl bg-white p-2 text-ink shadow-xl">
              {jumlah + perlu.length === 0 && <li className="px-3 py-2 text-[13px] text-muted">Belum ada notifikasi.</li>}
              {approval.map((a) => (
                <li key={a.id}>
                  <Link href="/dashboard/approval" className="block rounded-lg px-3 py-2 text-[13px] hover:bg-brand-soft">
                    <span className="block font-semibold">{a.judul}</span>
                    <span className="block text-xs text-muted">{a.keterangan}</span>
                  </Link>
                </li>
              ))}
              {perlu.map((u) => (
                <li key={u.id}>
                  <Link href="/dashboard/housekeeping" className="block rounded-lg px-3 py-2 text-[13px] hover:bg-brand-soft">
                    <span className="block font-semibold">Tugaskan staf untuk {u.kamar}</span>
                    <span className="block text-xs text-muted">Check-out hari ini pukul {u.jadwal}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[25px] leading-8 font-bold text-shadow-figma">
            {waktu.salam}, {pemilik.panggilan}.{" "}
            {jumlah ? `Ada ${jumlah} rekomendasi menunggu persetujuan Anda.` : "Belum ada rekomendasi yang menunggu."}
          </h2>
          <p className="mt-1.5 text-sm font-semibold text-brand-soft text-shadow-figma">
            {jumlah ? `${approval.map((a) => a.judul).join(", ")}. ` : ""}Tidak ada yang berubah sebelum Anda setuju.
          </p>
        </div>
        <Link
          href="/dashboard/approval"
          className="mr-[18px] flex h-[42px] items-center rounded-[10px] border border-brand bg-white px-5 text-sm font-semibold text-brand shadow-figma transition hover:-translate-y-0.5 hover:bg-brand-soft"
        >
          Tinjau Sekarang
        </Link>
      </div>
    </header>
  );
}
