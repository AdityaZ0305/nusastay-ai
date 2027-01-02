"use client";

import { useDasarReservasi } from "@/components/reservasi/useDasarReservasi";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { DetailReservasi } from "@/components/reservasi/DetailReservasi";
import { GrafikKamar } from "@/components/reservasi/GrafikKamar";
import { IkonDaftar, IkonKalender, IkonNaik } from "@/components/reservasi/icons";
import { TabelReservasi } from "@/components/reservasi/TabelReservasi";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { KUNCI_BUKA_MINGGU, bacaReservasi, reservasiAwal, hapusReservasi, ubahStatusReservasi, type Reservasi } from "@/lib/data/reservasi";
import { baca } from "@/lib/penyimpanan";
import { awalMinggu, hariIni, judulMinggu, selisihHari, tambahHari } from "@/lib/tanggal";

export default function ReservasiPage() {
  const dasar = useDasarReservasi();
  const [kamar, setKamar] = useState(kamarAwal);
  const [reservasi, setReservasi] = useState(reservasiAwal);
  const [sekarang, setSekarang] = useState(""); // diisi di browser
  const [geser, setGeser] = useState(0); // 0 = minggu ini, -1 = minggu lalu

  const [dipilih, setDipilih] = useState<Reservasi | null>(null);
  const tutup = useCallback(() => setDipilih(null), []);
  // Tutup detail saat halaman ditinggalkan
  useLayoutEffect(() => tutup, [tutup]);

  useEffect(() => {
    setKamar(baca(KUNCI_KAMAR, kamarAwal));
    setReservasi(bacaReservasi());
    const kini = hariIni();
    setSekarang(kini);
    // Setelah membuat reservasi, langsung tampilkan minggu check-in-nya
    const buka = sessionStorage.getItem(KUNCI_BUKA_MINGGU);
    if (buka) {
      setGeser(selisihHari(awalMinggu(kini), awalMinggu(buka)) / 7);
      sessionStorage.removeItem(KUNCI_BUKA_MINGGU);
    }
    // Cek tiap menit supaya pergantian minggu terjadi walau halaman dibiarkan terbuka
    const jam = setInterval(() => setSekarang(hariIni()), 60_000);
    return () => clearInterval(jam);
  }, []);

  const awal = sekarang ? tambahHari(awalMinggu(sekarang), geser * 7) : "";
  const akhir = awal ? tambahHari(awal, 6) : "";
  // Check-in menandai kamar Terisi, check-out menandainya Dibersihkan (untuk housekeeping)
  function ubahStatus(r: Reservasi, status: Reservasi["status"]) {
    const daftar = ubahStatusReservasi(r.id, status);
    if (!daftar) return false;
    setReservasi(daftar);
    setDipilih({ ...r, status });
    const statusKamar = status === "Check-in" ? "Terisi" : status === "Check-out" ? "Dibersihkan" : null;
    if (statusKamar) {
      const baru = baca(KUNCI_KAMAR, kamarAwal).map((k) => (k.id === r.kamarId ? { ...k, status: statusKamar } : k));
      try {
        localStorage.setItem(KUNCI_KAMAR, JSON.stringify(baru));
        setKamar(baru);
      } catch {
        // status reservasi sudah tersimpan; status kamar bisa diubah dari Properti & Kamar
      }
    }
    return true;
  }

  function batalkan(r: Reservasi) {
    const daftar = hapusReservasi(r.id);
    if (!daftar) return false;
    setReservasi(daftar);
    tutup();
    return true;
  }

  const urutan = (r: Reservasi) => kamar.findIndex((k) => k.id === r.kamarId);
  const mingguIni = reservasi
    .filter((r) => r.checkIn <= akhir && r.checkOut >= awal)
    .sort((a, b) => urutan(a) - urutan(b) || a.checkIn.localeCompare(b.checkIn));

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
          <Link
            href={`${dasar}/baru`}
            className="flex h-[41px] items-center rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma transition hover:bg-brand-dark"
          >
            Buat Reservasi
          </Link>
        </div>
      </header>

      <section className="mt-8 lg:mr-[45px]">
        <h2 className="mb-3.5 flex items-center gap-2 text-[17px] font-bold text-shadow-figma">
          <IkonNaik className="h-3.5 w-5 text-brand-dark" /> Okupansi Per Kamar
        </h2>
        {awal && <GrafikKamar awal={awal} kamar={kamar} reservasi={reservasi} onPilih={setDipilih} />}
      </section>

      <section className="mt-[60px]">
        <h2 className="mb-7 flex items-center gap-2 text-xl font-bold text-shadow-figma">
          <IkonDaftar className="size-8 text-black" /> Reservasi Minggu Ini
        </h2>
        {awal && <TabelReservasi kamar={kamar} reservasi={mingguIni} />}
      </section>

      {dipilih && (
        <DetailReservasi
          key={dipilih.id}
          reservasi={dipilih}
          semua={reservasi}
          kamar={kamar}
          sekarang={sekarang}
          onUbahStatus={ubahStatus}
          onBatalkan={batalkan}
          onTutup={tutup}
        />
      )}
    </div>
  );
}
