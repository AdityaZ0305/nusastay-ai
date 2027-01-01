"use client";

import { useCallback, useEffect, useState } from "react";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { FormReservasi } from "@/components/reservasi/FormReservasi";
import { GrafikKamar } from "@/components/reservasi/GrafikKamar";
import { IkonDaftar, IkonKalender, IkonNaik } from "@/components/reservasi/icons";
import { TabelReservasi } from "@/components/reservasi/TabelReservasi";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { KUNCI_RESERVASI, reservasiAwal, type Reservasi } from "@/lib/data/reservasi";
import { awalMinggu, hariIni, judulMinggu, selisihHari, tambahHari } from "@/lib/tanggal";

function baca<T>(kunci: string, cadangan: T[]): T[] {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci) ?? "null");
    return Array.isArray(isi) ? isi : cadangan;
  } catch {
    return cadangan;
  }
}

export default function ReservasiPage() {
  const [kamar, setKamar] = useState(kamarAwal);
  const [reservasi, setReservasi] = useState(reservasiAwal);
  const [sekarang, setSekarang] = useState(""); // diisi di browser
  const [geser, setGeser] = useState(0); // 0 = minggu ini, -1 = minggu lalu
  const [formBuka, setFormBuka] = useState(false);
  const tutup = useCallback(() => setFormBuka(false), []);

  useEffect(() => {
    setKamar(baca(KUNCI_KAMAR, kamarAwal));
    setReservasi(baca(KUNCI_RESERVASI, reservasiAwal));
    setSekarang(hariIni());
    // Cek tiap menit supaya pergantian minggu terjadi walau halaman dibiarkan terbuka
    const jam = setInterval(() => setSekarang(hariIni()), 60_000);
    return () => clearInterval(jam);
  }, []);

  const awal = sekarang ? tambahHari(awalMinggu(sekarang), geser * 7) : "";
  const akhir = awal ? tambahHari(awal, 6) : "";
  const urutan = (r: Reservasi) => kamar.findIndex((k) => k.id === r.kamarId);
  const mingguIni = reservasi
    .filter((r) => r.checkIn <= akhir && r.checkOut >= awal)
    .sort((a, b) => urutan(a) - urutan(b) || a.checkIn.localeCompare(b.checkIn));

  function simpan(r: Reservasi) {
    const baru = [...reservasi, r];
    try {
      localStorage.setItem(KUNCI_RESERVASI, JSON.stringify(baru));
    } catch {
      return false;
    }
    setReservasi(baru);
    // Pindah ke minggu check-in supaya reservasi baru langsung terlihat
    setGeser(selisihHari(awalMinggu(sekarang), awalMinggu(r.checkIn)) / 7);
    tutup();
    return true;
  }

  const panah = "grid size-6 place-items-center rounded-md bg-white font-bold text-brand shadow-figma hover:bg-brand-soft";

  return (
    <div className="text-ink">
      <header className="flex flex-wrap items-start justify-between gap-3 pt-2 lg:mr-[21px]">
        <div>
          <h1 className="flex items-center gap-2.5 text-[30px] leading-10 font-bold text-shadow-figma">
            <IkonKalender className="size-8" /> Kalender &amp; Reservasi
          </h1>
          <div className="flex min-h-6 flex-wrap items-center gap-2 text-sm">
            {awal && (
              <>
                <span className="text-shadow-figma">{judulMinggu(awal)}</span>
                <button type="button" onClick={() => setGeser((g) => g - 1)} aria-label="Minggu sebelumnya" className={panah}>‹</button>
                <button type="button" onClick={() => setGeser((g) => g + 1)} aria-label="Minggu berikutnya" className={panah}>›</button>
                {geser !== 0 && (
                  <button type="button" onClick={() => setGeser(0)} className="text-xs font-semibold text-brand underline">
                    Minggu ini
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 lg:mt-[15px]">
          <TombolNotifikasi />
          <button
            type="button"
            onClick={() => setFormBuka(true)}
            disabled={!sekarang}
            className="h-[41px] rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma transition hover:bg-brand-dark"
          >
            Buat Reservasi
          </button>
        </div>
      </header>

      <section className="mt-8 lg:mr-[45px]">
        <h2 className="mb-3.5 flex items-center gap-2 text-[17px] font-bold text-shadow-figma">
          <IkonNaik className="h-3.5 w-5 text-brand-dark" /> Okupansi Per Kamar
        </h2>
        {awal && <GrafikKamar awal={awal} kamar={kamar} reservasi={reservasi} />}
      </section>

      <section className="mt-[60px]">
        <h2 className="mb-7 flex items-center gap-2 text-xl font-bold text-shadow-figma">
          <IkonDaftar className="size-8 text-black" /> Reservasi Minggu Ini
        </h2>
        {awal && <TabelReservasi kamar={kamar} reservasi={mingguIni} />}
      </section>

      {formBuka && <FormReservasi kamar={kamar} reservasi={reservasi} onSimpan={simpan} onBatal={tutup} />}
    </div>
  );
}
