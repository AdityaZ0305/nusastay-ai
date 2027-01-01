"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { IkonHargaKompetitor, IkonLibur, IkonPasar } from "@/components/pasar/icons";
import { Jendela } from "@/components/pasar/Jendela";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { IkonPeringatan } from "@/components/reservasi/icons";
import { bacaCsv, type HasilCsv, type Salah } from "@/lib/csv";
import { KUNCI_KOMPETITOR, KUNCI_LIBUR, bacaKompetitor, bacaLibur, kompetitorAwal, liburAwal } from "@/lib/data/pasar";
import { formatTanggal } from "@/lib/tanggal";

type Popup =
  | { macam: "tambah" }
  | { macam: "batal" }
  | { macam: "kosongkan"; tabel: "libur" | "kompetitor" }
  | { macam: "impor"; jumlah: number; salah: Salah[] }
  | null;

const ringkasSalah = (salah: Salah[]) =>
  `baris ${salah[0].baris}: ${salah[0].alasan}${salah.length > 1 ? `, dan ${salah.length - 1} lainnya` : ""}`;

export default function DataPasarPage() {
  const [libur, setLibur] = useState(liburAwal);
  const [kompetitor, setKompetitor] = useState(kompetitorAwal);
  const [berkas, setBerkas] = useState(""); // nama file terpilih
  const [hasil, setHasil] = useState<HasilCsv | null>(null);
  const [jenis, setJenis] = useState("");
  const [errors, setErrors] = useState({ berkas: "", jenis: "" });
  const [popup, setPopup] = useState<Popup>(null);
  const inputBerkas = useRef<HTMLInputElement>(null);
  const tutup = useCallback(() => setPopup(null), []);

  useEffect(() => {
    setLibur(bacaLibur());
    setKompetitor(bacaKompetitor());
  }, []);

  const kosongkan = useCallback(() => {
    setBerkas("");
    setHasil(null);
    setJenis("");
    setErrors({ berkas: "", jenis: "" });
    if (inputBerkas.current) inputBerkas.current.value = "";
  }, []);

  // Form dikosongkan saat halaman ditinggalkan
  useLayoutEffect(
    () => () => {
      kosongkan();
      setPopup(null);
    },
    [kosongkan],
  );

  async function pilihBerkas(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const terbaca = f.size <= 1_000_000 ? bacaCsv(await f.text()) : null;
    setBerkas(f.name);
    setHasil(terbaca);
    setErrors((s) => ({
      ...s,
      berkas: terbaca
        ? ""
        : "File tidak bisa dibaca. Pakai CSV (maks. 1 MB) berkolom penginapan, harga, tanggal atau tanggal, nama, jenis",
    }));
  }

  function konfirmasi(e: FormEvent) {
    e.preventDefault();
    const teks = jenis.toLowerCase();
    const diminta = /kompetitor|harga/.test(teks) ? "kompetitor" : /libur|event/.test(teks) ? "libur" : null;
    const salah = { berkas: "", jenis: "" };
    if (!hasil) salah.berkas = berkas ? errors.berkas : "Pilih file CSV dulu";
    else if (!hasil.data.length) salah.berkas = "Tidak ada baris valid di file ini";
    if (!diminta) salah.jenis = "Ketik: Harga kompetitor, atau Hari libur & event";
    else if (hasil && diminta !== hasil.jenis)
      salah.jenis = `Isi file ini adalah ${hasil.jenis === "kompetitor" ? "Harga kompetitor" : "Hari libur & event"}`;
    setErrors(salah);
    if (salah.berkas || salah.jenis || !hasil) return;

    // Baris dengan kunci yang sama diganti dengan data terbaru
    try {
      if (hasil.jenis === "kompetitor") {
        const peta = new Map([...kompetitor, ...hasil.data].map((k) => [`${k.tanggal}|${k.penginapan.toLowerCase()}`, k]));
        const baru = [...peta.values()].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
        localStorage.setItem(KUNCI_KOMPETITOR, JSON.stringify(baru));
        setKompetitor(baru);
      } else {
        const peta = new Map([...libur, ...hasil.data].map((l) => [`${l.tanggal}|${l.nama.toLowerCase()}`, l]));
        const baru = [...peta.values()].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
        localStorage.setItem(KUNCI_LIBUR, JSON.stringify(baru));
        setLibur(baru);
      }
    } catch {
      setErrors({ ...salah, berkas: "Gagal menyimpan: penyimpanan browser penuh atau diblokir" });
      return;
    }
    setPopup({ macam: "impor", jumlah: hasil.data.length, salah: hasil.salah });
    kosongkan();
  }

  /** Menghapus semua isi satu tabel, misalnya kalau file CSV-nya batal dipakai */
  function kosongkanTabel(tabel: "libur" | "kompetitor") {
    try {
      localStorage.removeItem(tabel === "libur" ? KUNCI_LIBUR : KUNCI_KOMPETITOR);
    } catch {
      // penyimpanan diblokir: tabel tetap dikosongkan di layar
    }
    if (tabel === "libur") setLibur([]);
    else setKompetitor([]);
    setPopup(null);
  }

  const tombolKosongkan = (tabel: "libur" | "kompetitor") => (
    <button
      type="button"
      onClick={() => setPopup({ macam: "kosongkan", tabel })}
      className="ml-auto h-8 rounded-lg border border-brand-line bg-white px-3 text-xs font-semibold text-muted shadow-figma hover:bg-brand-soft"
    >
      Kosongkan Tabel
    </button>
  );

  function batal() {
    kosongkan();
    setPopup({ macam: "batal" });
  }

  const gayaInput = (salah: string) =>
    `h-[43px] w-full rounded-[9px] border px-3.5 text-sm ${salah ? "border-red-600" : "border-brand-line"}`;
  const kartu = "overflow-hidden rounded-[14px] border border-slate-200 bg-white";
  const judulKartu = "flex h-12 items-center gap-2.5 px-4 text-base font-bold text-shadow-figma";

  return (
    <div className="text-ink lg:mr-[14px]">
      <header className="flex flex-wrap items-start justify-between gap-3 pt-2 lg:mr-[11px]">
        <div>
          <h1 className="flex items-center gap-2.5 text-[30px] leading-10 font-bold text-shadow-figma">
            <IkonPasar className="h-7 w-8" /> Data Pasar
          </h1>
          <p className="text-sm text-shadow-figma">Periksa hari libur, event lokal, dan harga kamar milik para kompetitor Anda.</p>
        </div>
        <div className="flex items-center gap-[18px] lg:mt-[11px]">
          <TombolNotifikasi />
          <button
            type="button"
            onClick={() => setPopup({ macam: "tambah" })}
            className="h-[41px] rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            Tambah Data
          </button>
        </div>
      </header>

      <div className="mt-4 grid items-stretch gap-[9px] rounded-2xl bg-brand/70 px-2 py-1.5 shadow-figma lg:grid-cols-2">
        <section className={kartu}>
          <h2 className={judulKartu}>
            <IkonLibur className="size-[22px]" /> Hari Libur &amp; Event
            {libur.length > 0 && tombolKosongkan("libur")}
          </h2>
          <div className="max-h-[300px] overflow-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="sticky top-0 bg-[#f8fafc] text-[13px] text-shadow-figma">
                <tr className="h-[35px]">
                  <th className="px-12 font-bold">Tanggal</th>
                  <th className="px-10 font-bold">Nama</th>
                  <th className="px-10 font-bold">Jenis</th>
                </tr>
              </thead>
              <tbody>
                {libur.map((l) => (
                  <tr key={`${l.tanggal}${l.nama}`} className="h-[52px]">
                    <td className="px-5 font-bold whitespace-nowrap">{formatTanggal(l.tanggal)}</td>
                    <td className="px-2">{l.nama}</td>
                    <td className="px-10 whitespace-nowrap">{l.jenis}</td>
                  </tr>
                ))}
                {libur.length === 0 && (
                  <tr className="h-[52px]">
                    <td colSpan={3} className="px-5 text-center text-muted">Belum ada data. Impor file CSV di bawah.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className={kartu}>
          <h2 className={judulKartu}>
            <IkonHargaKompetitor className="size-5" /> Harga Kompetitor
            {kompetitor.length > 0 && tombolKosongkan("kompetitor")}
          </h2>
          <div className="max-h-[300px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[#f8fafc] text-[13px] text-shadow-figma">
                <tr className="h-[35px]">
                  <th className="px-5 font-bold">Penginapan</th>
                  <th className="px-3 font-bold">Harga</th>
                  <th className="px-3 font-bold">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {kompetitor.map((k) => (
                  <tr key={`${k.tanggal}${k.penginapan}`} className="h-[46px]">
                    <td className="px-5 font-bold">{k.penginapan}</td>
                    <td className="px-3 whitespace-nowrap">Rp {k.harga.toLocaleString("id-ID")}</td>
                    <td className="px-3 whitespace-nowrap">{formatTanggal(k.tanggal, "short", false)}</td>
                  </tr>
                ))}
                {kompetitor.length === 0 && (
                  <tr className="h-[52px]">
                    <td colSpan={3} className="px-5 text-center text-muted">Belum ada data. Impor file CSV di bawah.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {hasil && (
        <div role="status" className="mt-4 lg:mr-[7px] flex min-h-[42px] items-center gap-2.5 rounded-[10px] bg-[#fef3c7] px-4 py-2 text-sm font-bold text-[#d97706]">
          <IkonPeringatan className="size-[18px] shrink-0" />
          <p>
            Pratinjau impor: {hasil.data.length} baris valid
            {hasil.salah.length > 0 && `, ${hasil.salah.length} baris error (${ringkasSalah(hasil.salah)})`}.
          </p>
        </div>
      )}

      <form onSubmit={konfirmasi} noValidate className="mt-6 lg:mr-[7px] rounded-2xl bg-[#f8fafc] px-5 pt-4 pb-6">
        <h2 className="text-base font-bold text-shadow-figma">Impor CSV</h2>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-0.5 text-[13px] font-bold">File CSV</p>
            <label className={`flex cursor-pointer items-center focus-within:ring-2 focus-within:ring-brand/40 ${gayaInput(errors.berkas)}`}>
              <span className="truncate">{berkas}</span>
              <input ref={inputBerkas} type="file" accept=".csv,text/csv" onChange={pilihBerkas} aria-label="File CSV" className="sr-only" />
            </label>
            {errors.berkas && <p className="mt-1 text-xs text-red-600">{errors.berkas}</p>}
          </div>
          <div>
            <label htmlFor="jenis-data" className="mb-0.5 block text-[13px] font-bold">Jenis data</label>
            <input
              id="jenis-data"
              value={jenis}
              autoComplete="off"
              onChange={(e) => {
                setJenis(e.target.value);
                setErrors((s) => ({ ...s, jenis: "" }));
              }}
              className={`bg-transparent outline-none focus:ring-2 focus:ring-brand/40 ${gayaInput(errors.jenis)}`}
            />
            {errors.jenis && <p className="mt-1 text-xs text-red-600">{errors.jenis}</p>}
          </div>
        </div>
        <div className="mt-[17px] flex flex-wrap gap-3">
          <button type="submit" className="h-[41px] rounded-lg bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark">
            Konfirmasi Impor
          </button>
          <button
            type="button"
            onClick={batal}
            className="h-[43px] w-[77px] rounded-lg border border-brand-line text-sm font-semibold text-muted shadow-figma text-shadow-figma hover:bg-brand-soft"
          >
            Batal
          </button>
        </div>
      </form>

      {popup?.macam === "tambah" && (
        <Jendela
          judul="Tambah Data Pasar"
          tombol="Kembali ke formulir"
          onTutup={() => {
            tutup();
            inputBerkas.current?.focus();
          }}
        >
          <p>Impor CSV dari bagian Impor CSV yang sudah ada pada halaman Data Pasar.</p>
          <div className="mt-2 rounded-[9px] bg-[#f2f8f7] px-3.5 py-3 text-brand-line">
            <p className="font-bold break-all">{berkas || "Belum ada file yang dipilih"}</p>
            <p className="mt-1 text-slate-600">
              {hasil
                ? `${hasil.data.length} baris valid${hasil.salah.length ? ` · ${hasil.salah.length} baris bermasalah (${ringkasSalah(hasil.salah)})` : ""}.`
                : "Pilih file di isian File CSV."}
            </p>
          </div>
        </Jendela>
      )}

      {popup?.macam === "batal" && (
        <Jendela
          judul="Impor Dibatalkan"
          tombol="Tutup"
          onTutup={tutup}
          ikon={
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="m15 9-6 6M9 9l6 6" />
            </svg>
          }
        >
          <p>Tidak ada data yang diubah.</p>
        </Jendela>
      )}

      {popup?.macam === "kosongkan" && (
        <Jendela
          judul="Kosongkan Tabel?"
          tombol="Ya, Kosongkan"
          onTombol={() => kosongkanTabel(popup.tabel)}
          onTutup={tutup}
        >
          <p>Semua data di tabel {popup.tabel === "libur" ? "Hari Libur & Event" : "Harga Kompetitor"} akan dihapus.</p>
        </Jendela>
      )}

      {popup?.macam === "impor" && (
        <Jendela judul="Konfirmasi Impor" ikon={<span aria-hidden="true">!</span>} tombol="Tutup" onTutup={tutup}>
          <p className="text-shadow-figma">Pratinjau hasil impor CSV Anda.</p>
          <div className="mt-2 rounded-[9px] bg-[#f2f8f7] px-3.5 py-3 text-brand-line">
            <p className="font-bold">{popup.jumlah} baris valid berhasil diimpor</p>
            <p className="mt-1 text-slate-600">
              {popup.salah.map((s) => `Baris ${s.baris} dilewati karena ${s.alasan}.`).slice(0, 3).join(" ")}
              {popup.salah.length > 3 && ` Dan ${popup.salah.length - 3} baris lain dilewati.`}
              {!popup.salah.length && "Tidak ada baris yang dilewati."}
            </p>
          </div>
        </Jendela>
      )}
    </div>
  );
}
