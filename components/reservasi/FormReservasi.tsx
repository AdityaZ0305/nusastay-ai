"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import type { Kamar } from "@/lib/data/properti";
import { STATUS_RESERVASI, type Reservasi } from "@/lib/data/reservasi";
import { bacaTanggal, formatTanggal } from "@/lib/tanggal";

type Props = {
  kamar: Kamar[];
  reservasi: Reservasi[];
  onSimpan: (r: Reservasi) => boolean;
  onBatal: () => void;
};

const kosong = { nama: "", kamar: "", checkIn: "", checkOut: "", status: "" };
type Nama = keyof typeof kosong;

// Ketik angka saja, garis miring muncul otomatis: 22122026 -> 22/12/2026
function beriGarisMiring(teks: string) {
  const a = teks.replace(/\D/g, "").slice(0, 8);
  return [a.slice(0, 2), a.slice(2, 4), a.slice(4)].filter(Boolean).join("/");
}

export function FormReservasi({ kamar, reservasi, onSimpan, onBatal }: Props) {
  const [nilai, setNilai] = useState(kosong);
  const [errors, setErrors] = useState<Partial<Record<Nama | "umum", string>>>({});
  const id = useId();

  useEffect(() => {
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && onBatal();
    window.addEventListener("keydown", tutup);
    return () => window.removeEventListener("keydown", tutup);
  }, [onBatal]);

  function simpan(e: FormEvent) {
    e.preventDefault();
    const salah: typeof errors = {};
    const nama = nilai.nama.trim();
    const dipilih = kamar.find((k) => k.nama.toLowerCase() === nilai.kamar.trim().toLowerCase());
    const status = STATUS_RESERVASI.find((s) => s.toLowerCase() === nilai.status.trim().toLowerCase());
    const masuk = bacaTanggal(nilai.checkIn);
    const keluar = bacaTanggal(nilai.checkOut);

    if (!nama) salah.nama = "Nama tamu wajib diisi";
    if (!dipilih) salah.kamar = "Ketik nama kamar yang terdaftar";
    if (!masuk) salah.checkIn = "Isi tanggal dengan format hari/bulan/tahun";
    if (!keluar) salah.checkOut = "Isi tanggal dengan format hari/bulan/tahun";
    else if (masuk && keluar <= masuk) salah.checkOut = "Check-out harus setelah check-in";
    if (!status) salah.status = `Ketik salah satu: ${STATUS_RESERVASI.join(", ")}`;

    // Cegah satu kamar dipesan dua tamu di tanggal yang sama
    if (dipilih && masuk && keluar) {
      const bentrok = reservasi.find((r) => r.kamarId === dipilih.id && masuk < r.checkOut && keluar > r.checkIn);
      if (bentrok)
        salah.umum = `${dipilih.nama} sudah dipesan ${bentrok.nama} (${formatTanggal(bentrok.checkIn)} - ${formatTanggal(bentrok.checkOut)})`;
    }

    setErrors(salah);
    if (Object.keys(salah).length || !dipilih || !masuk || !keluar || !status) return;
    const berhasil = onSimpan({ id: `r-${Date.now()}`, nama, kamarId: dipilih.id, checkIn: masuk, checkOut: keluar, status });
    if (!berhasil) setErrors({ umum: "Gagal menyimpan: penyimpanan browser penuh atau diblokir" });
  }

  const isian = (nama: Nama, label: string, tanggal = false) => (
    <div>
      <label htmlFor={`${id}-${nama}`} className="mb-0.5 block text-sm font-bold">{label}</label>
      <input
        id={`${id}-${nama}`}
        value={nilai[nama]}
        autoComplete="off"
        autoFocus={nama === "nama"}
        inputMode={tanggal ? "numeric" : undefined}
        aria-invalid={!!errors[nama]}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const v = tanggal ? beriGarisMiring(e.target.value) : e.target.value;
          setNilai((s) => ({ ...s, [nama]: v }));
          setErrors((s) => ({ ...s, [nama]: "", umum: "" }));
        }}
        className={`h-[42px] w-full rounded-[9px] border bg-[#f2f8f7] px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40 ${
          errors[nama] ? "border-red-600" : "border-brand-line"
        }`}
      />
      {errors[nama] && <p className="mt-1 text-xs text-red-600">{errors[nama]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-30" onMouseDown={(e) => e.target === e.currentTarget && onBatal()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-judul`}
        onSubmit={simpan}
        noValidate
        className="absolute inset-x-3 top-3 max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-brand-line bg-white p-6 shadow-figma lg:top-[93px] lg:right-[32px] lg:left-auto lg:max-h-[calc(100dvh-105px)] lg:w-[600px]"
      >
        <h2 id={`${id}-judul`} className="text-[25px] leading-7 font-bold text-shadow-figma">Buat Reservasi Baru</h2>
        <p className="mt-3 text-sm">Isi data tamu dan tanggal menginap.</p>

        <div className="mt-6 space-y-4">
          {isian("nama", "Nama Tamu")}
          {isian("kamar", `Nama Kamar (${kamar.map((k) => k.nama).join("/")})`)}
          <div className="grid gap-4 sm:grid-cols-2">
            {isian("checkIn", "Check-in (Hari/Bulan/Tahun)", true)}
            {isian("checkOut", "Check-out (Hari/Bulan/Tahun)", true)}
          </div>
          {isian("status", `Status (${STATUS_RESERVASI.join("/")})`)}
        </div>

        {errors.umum && <p role="alert" className="mt-4 text-sm font-semibold text-red-600">{errors.umum}</p>}

        <div className="mt-6 flex gap-2">
          <button type="submit" className="h-10 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark">
            Simpan
          </button>
          <button type="button" onClick={onBatal} className="h-10 rounded-lg bg-slate-100 px-3.5 text-sm font-semibold text-brand shadow-figma hover:bg-brand-soft">
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}
