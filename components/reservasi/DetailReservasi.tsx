"use client";

import { useEffect, useId, useState } from "react";
import type { Kamar } from "@/lib/data/properti";
import type { Reservasi } from "@/lib/data/reservasi";
import { formatTanggal, selisihHari } from "@/lib/tanggal";

const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

// Urutan status: Pending → Terkonfirmasi → Check-in → Check-out
const LANJUT = {
  Pending: { status: "Terkonfirmasi", tombol: "Konfirmasi" },
  Terkonfirmasi: { status: "Check-in", tombol: "Check-in" },
  "Check-in": { status: "Check-out", tombol: "Check-out" },
  "Check-out": null,
} as const;

type Props = {
  reservasi: Reservasi;
  semua: Reservasi[];
  kamar: Kamar[];
  sekarang: string;
  onUbahStatus: (r: Reservasi, status: Reservasi["status"]) => boolean;
  onBatalkan: (r: Reservasi) => boolean;
  onTutup: () => void;
};

export function DetailReservasi({ reservasi: r, semua, kamar, sekarang, onUbahStatus, onBatalkan, onTutup }: Props) {
  const [gagal, setGagal] = useState(false);
  const lanjut = LANJUT[r.status];
  const [yakin, setYakin] = useState(false);
  // Tamu yang sudah Check-in atau Check-out tidak bisa dibatalkan
  const bisaBatal = r.status === "Pending" || r.status === "Terkonfirmasi";
  // Check-in hanya boleh mulai tanggalnya, dan kalau tamu sebelumnya sudah keluar
  const tamuLain = semua.find((x) => x.id !== r.id && x.kamarId === r.kamarId && x.status === "Check-in");
  const halangan =
    lanjut?.status !== "Check-in"
      ? ""
      : sekarang < r.checkIn
        ? `Check-in baru bisa mulai ${formatTanggal(r.checkIn)}.`
        : tamuLain
          ? `Kamar masih ditempati ${tamuLain.nama}. Check-out tamu itu dulu.`
          : "";
  const idJudul = useId();
  const malam = selisihHari(r.checkIn, r.checkOut);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  const baris: [string, string][] = [
    ["Kamar", kamar.find((k) => k.id === r.kamarId)?.nama ?? "-"],
    ["Tanggal Check-In", formatTanggal(r.checkIn)],
    ["Tanggal Check-Out", formatTanggal(r.checkOut)],
    ["Lama Menginap", `${malam} malam`],
    ["Jumlah Tamu", r.jumlahTamu ? `${r.jumlahTamu} orang` : "-"],
    ["Harga / Malam", r.harga ? rupiah(r.harga) : "-"],
    ["Total", r.harga ? rupiah(r.harga * malam) : "-"],
    ["Status", r.status],
  ];

  return (
    <div className="fixed inset-0 z-30 grid place-items-center p-3" onMouseDown={(e) => e.target === e.currentTarget && onTutup()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        className="max-h-full w-full max-w-[460px] overflow-y-auto rounded-2xl border border-brand-line bg-white p-6 shadow-figma"
      >
        <h2 id={idJudul} className="text-[25px] leading-7 font-bold break-words text-shadow-figma">{r.nama}</h2>
        <p className="mt-3 text-sm">Detail reservasi tamu.</p>

        <dl className="mt-5 divide-y divide-slate-200 rounded-[9px] border border-brand-line bg-[#f2f8f7] px-3.5 text-sm">
          {baris.map(([label, isi]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="font-bold">{label}</dt>
              <dd className="text-right">{isi}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-4 mb-0.5 text-sm font-bold">Catatan Tambahan</h3>
        <p className="rounded-[9px] border border-brand-line bg-[#f2f8f7] px-3.5 py-3 text-sm break-words whitespace-pre-wrap">
          {r.catatan || "Tidak ada catatan."}
        </p>

        {halangan && <p className="mt-4 text-sm text-muted">{halangan}</p>}
        {gagal && <p role="alert" className="mt-4 text-sm font-semibold text-red-600">Gagal menyimpan perubahan.</p>}

        {yakin ? (
          <div role="alertdialog" aria-label="Konfirmasi pembatalan" className="mt-5 rounded-[9px] bg-[#fee2e2] p-3.5">
            <p className="text-sm font-bold text-[#dc2626]">
              Batalkan reservasi {r.nama}? Datanya dihapus dan tidak bisa dikembalikan.
            </p>
            <div className="mt-3 flex gap-3">
              <button
                type="button"
                onClick={() => setGagal(!onBatalkan(r))}
                className="h-10 rounded-lg bg-[#dc2626] px-4 text-sm font-semibold text-white shadow-figma hover:brightness-95"
              >
                Ya, batalkan
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => setYakin(false)}
                className="h-10 rounded-lg bg-white px-4 text-sm font-semibold text-brand shadow-figma hover:bg-brand-soft"
              >
                Tidak
              </button>
            </div>
          </div>
        ) : (
        <div className="mt-5 flex flex-wrap gap-3">
          {lanjut && (
            <button
              type="button"
              disabled={!!halangan}
              onClick={() => setGagal(!onUbahStatus(r, lanjut.status))}
              className="h-10 rounded-lg bg-[#4bc377] px-4 text-sm font-semibold text-white shadow-figma hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {lanjut.tombol}
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={onTutup}
            className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            Tutup
          </button>
          {bisaBatal && (
            <button
              type="button"
              onClick={() => setYakin(true)}
              className="h-10 rounded-lg border border-[#dc2626] bg-white px-4 text-sm font-semibold text-[#dc2626] shadow-figma hover:bg-[#fee2e2]"
            >
              Batalkan Reservasi
            </button>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
