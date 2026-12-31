"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import type { Kamar } from "@/lib/data/properti";
import { IkonKamera } from "./icons";

const MAKS_FOTO = 5;
const PILIHAN_STATUS = "Tersedia/Terisi/Dibersihkan/Renovasi";

// Foto diperkecil lalu diubah jadi teks (data URL) supaya bisa disimpan di browser
async function kecilkan(berkas: File) {
  const gambar = await createImageBitmap(berkas);
  const skala = Math.min(1, 800 / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  kanvas.getContext("2d")!.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  return kanvas.toDataURL("image/jpeg", 0.75);
}
const gayaInput =
  "w-full rounded-[9px] border bg-[#f2f8f7] px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40";
const tombol = "h-10 rounded-lg px-3.5 text-sm font-semibold shadow-figma";

type Props = {
  kamar: Kamar | null; // null = tambah kamar baru
  namaTerpakai: string[];
  onSimpan: (k: Kamar) => boolean; // false = gagal disimpan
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
  const [pesan, setPesan] = useState<{ teks: string; gagal?: boolean } | null>(null);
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
      setPesan(null);
    },
  });

  async function tambahFoto(e: ChangeEvent<HTMLInputElement>) {
    const berkas = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    const sisa = MAKS_FOTO - foto.length;
    let salah = berkas.length > sisa ? `Maksimal ${MAKS_FOTO} gambar` : "";
    const baru: string[] = [];
    for (const f of berkas.slice(0, sisa)) {
      try {
        baru.push(await kecilkan(f));
      } catch {
        salah = "Ada gambar yang tidak bisa dibaca, gunakan JPG atau PNG";
      }
    }
    setErrors((s) => ({ ...s, foto: salah }));
    setFoto((lama) => [...lama, ...baru].slice(0, MAKS_FOTO));
    setPesan(null);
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

    const berhasil = onSimpan({
      id: kamar?.id ?? `kamar-${Date.now()}`,
      nama,
      tipe: nilai.tipe.trim(),
      deskripsi: nilai.deskripsi.trim(),
      harga,
      status: kamar ? nilai.status.trim() : "Tersedia",
      foto,
      // posisi potongan hanya berlaku untuk foto aslinya
      posisiFoto: foto[0] === kamar?.foto[0] ? kamar?.posisiFoto : undefined,
    });
    setPesan(
      berhasil
        ? { teks: "Perubahan tersimpan" }
        : { teks: "Gagal menyimpan: penyimpanan browser penuh. Kurangi gambar lalu coba lagi.", gagal: true },
    );
  }

  const garis = (nama: keyof typeof nilai) => (errors[nama] ? "border-red-600" : "border-brand-line");
  const edit = kamar !== null;
  const tebal = edit ? "font-semibold" : "font-bold";

  const isianNama = (
    <Isian nama="nama" label={edit ? "Nama Kamar" : "Nama / Jenis Kamar"} tebal={tebal} error={errors.nama}>
      <input {...field("nama")} autoFocus className={`h-[42px] ${gayaInput} ${garis("nama")}`} />
    </Isian>
  );

  return (
    // Saat edit, klik di luar form tidak menutup supaya isian tidak hilang tanpa sengaja
    <div className="fixed inset-0 z-30" onMouseDown={(e) => !edit && e.target === e.currentTarget && onBatal()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        onSubmit={simpan}
        noValidate
        className={`absolute inset-x-3 top-3 max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-brand-line bg-white p-6 shadow-figma lg:right-[47px] lg:left-auto lg:max-w-[calc(100vw-300px)] ${
          edit
            ? "lg:top-[25px] lg:max-h-[calc(100dvh-33px)] lg:w-[836px]"
            : "lg:top-[71px] lg:max-h-[calc(100dvh-89px)] lg:w-[861px]"
        }`}
      >
        <h2 id={idJudul} className="text-[25px] leading-7 font-bold break-words text-shadow-figma">
          {edit ? kamar.nama : "Tambah Kamar Baru"}
        </h2>
        <p className={`mt-3 text-sm ${edit ? "text-shadow-figma" : ""}`}>
          {edit ? "Periksa dan edit detail kamar ini." : "Berikan deskripsi dan status untuk kamar baru penginapan Anda."}
        </p>

        <div className={edit ? "mt-7 space-y-3.5" : "mt-7 space-y-4"}>
          {edit ? (
            <div className="grid items-end gap-x-7 gap-y-3.5 sm:grid-cols-[270px_minmax(0,1fr)]">
              {isianNama}
              <Isian nama="status" label={`Status Kamar (${PILIHAN_STATUS})`} tebal={tebal} error={errors.status}>
                <input {...field("status")} className={`h-[42px] sm:max-w-[354px] ${gayaInput} ${garis("status")}`} />
              </Isian>
            </div>
          ) : (
            isianNama
          )}
          <Isian nama="tipe" label="Tipe Kamar (Twin/Suite/Bunk Bedroom)" tebal={edit ? "font-bold" : tebal} error={errors.tipe}>
            <input {...field("tipe")} className={`h-[42px] ${gayaInput} ${garis("tipe")}`} />
          </Isian>
          <Isian nama="deskripsi" label="Deskripsi Fasilitas" tebal={tebal} error={errors.deskripsi}>
            <textarea
              {...field("deskripsi")}
              className={`block min-h-24 resize-y py-3 ${edit ? "h-[151px]" : "h-[258px]"} ${gayaInput} ${garis("deskripsi")}`}
            />
          </Isian>
          <Isian
            nama="harga"
            label={edit ? "Harga / Malam (Rupiah)" : <>Harga /Malam <span className="font-normal">(Rupiah)</span></>}
            tebal={tebal}
            error={errors.harga}
          >
            <input {...field("harga")} inputMode="numeric" className={`h-[42px] ${gayaInput} ${garis("harga")}`} />
          </Isian>
        </div>

        <p className={`mb-1 text-sm font-semibold ${edit ? "mt-3" : "mt-7"}`}>
          Tambahkan Gambar Kamar Baru ({edit ? "Upload maksimal 5" : "Upload Maximal 5 Gambar"})
        </p>
        <label
          className={`flex h-[42px] items-center justify-center rounded-[9px] border border-brand-line bg-[#f2f8f7] text-brand-line focus-within:ring-2 focus-within:ring-brand/40 ${
            foto.length >= MAKS_FOTO ? "opacity-50" : "cursor-pointer hover:bg-brand-soft"
          }`}
        >
          <IkonKamera className="h-[22px] w-[26px]" />
          <input type="file" accept="image/*" multiple onChange={tambahFoto} disabled={foto.length >= MAKS_FOTO} aria-label="Pilih gambar kamar" className="sr-only" />
        </label>
        {errors.foto && <p className="mt-1 text-xs text-red-600">{errors.foto}</p>}
        {(edit || foto.length > 0) && (
          <ul
            className={`mt-2.5 flex flex-wrap items-center gap-3 ${
              edit ? "min-h-[152px] rounded-[9px] border border-brand-line bg-[#f2f8f7] p-3" : ""
            }`}
          >
            {foto.map((url, i) => (
              <li key={`${i}-${url.slice(-24)}`} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Gambar ${i + 1}`}
                  className={`w-auto rounded-md object-cover ${edit ? "h-[126px] max-w-[265px]" : "h-16 max-w-24 shadow-figma"}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setFoto(foto.filter((_, n) => n !== i));
                    setPesan(null);
                  }}
                  aria-label={`Hapus gambar ${i + 1}`}
                  className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-brand text-xs font-bold text-white shadow-figma"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-4">
          {edit ? (
            <>
              <button type="button" onClick={onBatal} className={`${tombol} bg-brand text-white hover:bg-brand-dark`}>
                Tutup
              </button>
              <button type="submit" className={`${tombol} bg-[#4bc377] text-white hover:brightness-95`}>
                Simpan Perubahan
              </button>
              <Link href="/dashboard/reservasi" className={`${tombol} flex items-center bg-slate-100 text-brand hover:bg-brand-soft`}>
                Lihat kalender
              </Link>
            </>
          ) : (
            <>
              <button type="submit" className={`${tombol} bg-brand text-white hover:bg-brand-dark`}>
                Simpan
              </button>
              <button type="button" onClick={onBatal} className={`${tombol} -ml-2 bg-slate-100 text-brand hover:bg-brand-soft`}>
                Batal
              </button>
            </>
          )}
          {pesan && (
            <p role="status" className={`text-sm font-semibold ${pesan.gagal ? "text-red-600" : "text-green-700"}`}>
              {pesan.teks}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

type IsianProps = { nama: string; label: ReactNode; tebal: string; error?: string; children: ReactNode };

function Isian({ nama, label, tebal, error, children }: IsianProps) {
  return (
    <div>
      <label htmlFor={`kamar-${nama}`} className={`mb-0.5 block text-sm ${tebal}`}>{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
