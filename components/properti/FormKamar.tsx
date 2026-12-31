"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import type { Kamar } from "@/lib/data/properti";
import { IkonKamera } from "./icons";

const MAKS_FOTO = 5;
const gayaInput =
  "w-full rounded-[9px] border bg-[#f2f8f7] px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40";

type Props = {
  kamar: Kamar | null; // null = tambah kamar baru
  namaTerpakai: string[];
  onSimpan: (k: Kamar) => void;
  onBatal: () => void;
};

export function FormKamar({ kamar, namaTerpakai, onSimpan, onBatal }: Props) {
  const [nilai, setNilai] = useState({
    nama: kamar?.nama ?? "",
    tipe: kamar?.tipe ?? "",
    deskripsi: kamar?.deskripsi ?? "",
    harga: kamar ? kamar.harga.toLocaleString("id-ID") : "",
    status: kamar?.status ?? "",
  });
  const [foto, setFoto] = useState<string[]>(kamar?.foto ?? []);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof nilai | "foto", string>>>({});
  const idJudul = useId();

  // Tombol Esc menutup form
  useEffect(() => {
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && onBatal();
    window.addEventListener("keydown", tutup);
    return () => window.removeEventListener("keydown", tutup);
  }, [onBatal]);

  const field = (nama: keyof typeof nilai) => ({
    id: `kamar-${nama}`,
    value: nilai[nama],
    autoComplete: "off",
    "aria-invalid": !!errors[nama],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let v = e.target.value;
      // Harga hanya menerima angka, lalu diberi titik ribuan otomatis
      if (nama === "harga") {
        const angka = v.replace(/\D/g, "").slice(0, 10);
        v = angka ? Number(angka).toLocaleString("id-ID") : "";
      }
      setNilai((s) => ({ ...s, [nama]: v }));
      setErrors((s) => ({ ...s, [nama]: "" }));
    },
  });

  function tambahFoto(e: ChangeEvent<HTMLInputElement>) {
    const berkas = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    const sisa = MAKS_FOTO - foto.length;
    setErrors((s) => ({ ...s, foto: berkas.length > sisa ? `Maksimal ${MAKS_FOTO} gambar` : "" }));
    setFoto([...foto, ...berkas.slice(0, sisa).map((f) => URL.createObjectURL(f))]);
  }

  function simpan(e: FormEvent) {
    e.preventDefault();
    const nama = nilai.nama.trim();
    const salah: typeof errors = {};
    if (!nama) salah.nama = "Nama kamar wajib diisi";
    else if (namaTerpakai.some((n) => n.toLowerCase() === nama.toLowerCase())) salah.nama = "Nama kamar sudah dipakai";
    if (!nilai.tipe.trim()) salah.tipe = "Tipe kamar wajib diisi";
    if (!nilai.deskripsi.trim()) salah.deskripsi = "Deskripsi fasilitas wajib diisi";
    const harga = Number(nilai.harga.replace(/\D/g, ""));
    if (!harga) salah.harga = "Harga wajib diisi";
    if (kamar && !nilai.status.trim()) salah.status = "Status kamar wajib diisi";
    setErrors(salah);
    if (Object.keys(salah).length) return;

    onSimpan({
      id: kamar?.id ?? `kamar-${Date.now()}`,
      nama,
      tipe: nilai.tipe.trim(),
      deskripsi: nilai.deskripsi.trim(),
      harga,
      status: kamar ? nilai.status.trim() : "Tersedia",
      foto,
    });
  }

  const garis = (nama: keyof typeof nilai) => (errors[nama] ? "border-red-600" : "border-brand-line");

  return (
    <div className="fixed inset-0 z-30" onMouseDown={(e) => e.target === e.currentTarget && onBatal()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        onSubmit={simpan}
        noValidate
        className="absolute inset-x-3 top-3 max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-brand-line bg-white p-6 shadow-figma lg:top-[71px] lg:right-[47px] lg:left-auto lg:max-h-[calc(100dvh-89px)] lg:w-[861px] lg:max-w-[calc(100vw-300px)]"
      >
        <h2 id={idJudul} className="text-[25px] leading-7 font-bold text-shadow-figma">
          {kamar ? "Edit Detail Kamar" : "Tambah Kamar Baru"}
        </h2>
        <p className="mt-3 text-sm">
          {kamar
            ? "Ubah deskripsi dan status kamar penginapan Anda."
            : "Berikan deskripsi dan status untuk kamar baru penginapan Anda."}
        </p>

        <div className="mt-7 space-y-4">
          <Isian nama="nama" label="Nama / Jenis Kamar" error={errors.nama}>
            <input {...field("nama")} autoFocus className={`h-[42px] ${gayaInput} ${garis("nama")}`} />
          </Isian>
          <Isian nama="tipe" label="Tipe Kamar (Twin/Suite/Bunk Bedroom)" error={errors.tipe}>
            <input {...field("tipe")} className={`h-[42px] ${gayaInput} ${garis("tipe")}`} />
          </Isian>
          <Isian nama="deskripsi" label="Deskripsi Fasilitas" error={errors.deskripsi}>
            <textarea {...field("deskripsi")} className={`block h-[258px] min-h-24 resize-y py-3 ${gayaInput} ${garis("deskripsi")}`} />
          </Isian>
          <Isian nama="harga" label={<>Harga /Malam <span className="font-normal">(Rupiah)</span></>} error={errors.harga}>
            <input {...field("harga")} inputMode="numeric" className={`h-[42px] ${gayaInput} ${garis("harga")}`} />
          </Isian>
          {kamar && (
            <Isian nama="status" label="Status Kamar (Tersedia/Terisi/Dibersihkan)" error={errors.status}>
              <input {...field("status")} className={`h-[42px] ${gayaInput} ${garis("status")}`} />
            </Isian>
          )}
        </div>

        <p className="mt-7 mb-1 text-sm font-semibold">Tambahkan Gambar Kamar Baru (Upload Maximal 5 Gambar)</p>
        <label
          className={`flex h-[42px] items-center justify-center rounded-[9px] border border-brand-line bg-[#f2f8f7] text-brand-line focus-within:ring-2 focus-within:ring-brand/40 ${
            foto.length >= MAKS_FOTO ? "opacity-50" : "cursor-pointer hover:bg-brand-soft"
          }`}
        >
          <IkonKamera className="h-[22px] w-[26px]" />
          <input type="file" accept="image/*" multiple onChange={tambahFoto} disabled={foto.length >= MAKS_FOTO} aria-label="Pilih gambar kamar" className="sr-only" />
        </label>
        {errors.foto && <p className="mt-1 text-xs text-red-600">{errors.foto}</p>}
        {foto.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {foto.map((url, i) => (
              <li key={url} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Gambar ${i + 1}`} className="h-16 w-24 rounded-lg object-cover shadow-figma" />
                <button
                  type="button"
                  onClick={() => setFoto(foto.filter((f) => f !== url))}
                  aria-label={`Hapus gambar ${i + 1}`}
                  className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-brand text-xs font-bold text-white shadow-figma"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex gap-2">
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

function Isian({ nama, label, error, children }: { nama: string; label: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`kamar-${nama}`} className="mb-0.5 block text-sm font-bold">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
