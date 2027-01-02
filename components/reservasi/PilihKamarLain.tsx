"use client";

import { useDasarReservasi } from "@/components/reservasi/useDasarReservasi";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import type { Kamar } from "@/lib/data/properti";
import type { Reservasi } from "@/lib/data/reservasi";
import { formatRentangPanjang, selisihHari, tambahHari } from "@/lib/tanggal";

type Props = {
  nama: string;
  jumlah: string;
  masuk: string;
  keluar: string;
  kamarDiminta: Kamar;
  opsi: Kamar[]; // kamar yang kosong di rentang tanggal tersebut
  reservasi: Reservasi[];
  onKonfirmasi: (k: Kamar) => void;
  onPakaiTanggal: (masuk: string, keluar: string) => void;
  onTutup: () => void;
};

// Tanggal terdekat setelahnya dengan lama menginap yang sama, di kamar yang diminta
function tanggalKosongBerikutnya(kamarId: string, masuk: string, keluar: string, reservasi: Reservasi[]) {
  const malam = selisihHari(masuk, keluar);
  let dari = masuk;
  for (;;) {
    const ke = tambahHari(dari, malam);
    const tabrakan = reservasi.find((r) => r.kamarId === kamarId && dari < r.checkOut && ke > r.checkIn);
    if (!tabrakan) return [dari, ke] as const;
    dari = tabrakan.checkOut;
  }
}

export function PilihKamarLain(p: Props) {
  const dasar = useDasarReservasi();
  const idJudul = useId();
  const [idPilihan, setIdPilihan] = useState(p.opsi[0]?.id);
  const pilihan = p.opsi.find((k) => k.id === idPilihan);
  const { onTutup } = p;

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  const usul = pilihan ? null : tanggalKosongBerikutnya(p.kamarDiminta.id, p.masuk, p.keluar, p.reservasi);
  const tamu = [p.nama, p.jumlah && `${Number(p.jumlah)} tamu`].filter(Boolean);
  const ringkasan = (k: Kamar) => [...tamu, `${k.nama} Rp ${k.harga.toLocaleString("id-ID")} / malam`].join(", ");
  const utama = "h-10 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark";

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/20 p-3" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        className="max-h-full w-full max-w-[464px] overflow-y-auto rounded-2xl border border-brand-line bg-white p-6 shadow-figma"
      >
        <h2 id={idJudul} className="text-[25px] leading-7 font-bold text-shadow-figma">
          {pilihan ? "Pilih Kamar Lain" : "Pilih Tanggal Lain"}
        </h2>
        <p className="mt-2.5 text-sm text-shadow-figma">
          {pilihan
            ? `${pilihan.nama} adalah salah satu opsinya setelah jadwal bentrok.`
            : `Semua kamar penuh di tanggal itu. Ini tanggal kosong terdekat untuk ${p.kamarDiminta.nama}.`}
        </p>

        <div className="mt-3 max-h-[280px] space-y-2 overflow-y-auto">
          {p.opsi.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={k.id === idPilihan}
              onClick={() => setIdPilihan(k.id)}
              className={`block w-full rounded-[9px] border bg-[#f2f8f7] px-3 py-3 text-left text-sm text-brand-line hover:bg-brand-soft ${
                k.id === idPilihan ? "border-brand-line" : "border-transparent"
              }`}
            >
              <span className="block">{ringkasan(k)}</span>
              <span className="mt-1 block font-bold">{formatRentangPanjang(p.masuk, p.keluar)}</span>
            </button>
          ))}
          {usul && (
            <div className="rounded-[9px] bg-[#f2f8f7] px-3 py-3 text-sm text-brand-line">
              <p>{ringkasan(p.kamarDiminta)}</p>
              <p className="mt-1 font-bold">{formatRentangPanjang(...usul)}</p>
            </div>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap gap-4">
          {pilihan ? (
            <button type="button" autoFocus onClick={() => p.onKonfirmasi(pilihan)} className={utama}>
              Konfirmasi Kamar
            </button>
          ) : (
            usul && (
              <button type="button" autoFocus onClick={() => p.onPakaiTanggal(...usul)} className={utama}>
                Konfirmasi Tanggal
              </button>
            )
          )}
          <Link
            href={dasar}
            className="flex h-[42px] items-center rounded-lg border border-brand-line bg-slate-100 px-3.5 text-sm font-semibold text-brand shadow-figma hover:bg-brand-soft"
          >
            Kembali ke kalender
          </Link>
        </div>
      </div>
    </div>
  );
}
