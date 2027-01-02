"use client";

import { useDasarReservasi } from "@/components/reservasi/useDasarReservasi";
import Link from "next/link";
import { useCallback, useLayoutEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { Kamar } from "@/lib/data/properti";
import type { Reservasi, ReservasiBaru } from "@/lib/data/reservasi";
import { bacaTanggal, formatRentang, formatTanggal } from "@/lib/tanggal";
import { IkonPeringatan, IkonUbah } from "./icons";
import { PilihKamarLain } from "./PilihKamarLain";

const kosong = { nama: "", kamar: "", checkIn: "", checkOut: "", jumlah: "", harga: "", catatan: "" };
type Nama = keyof typeof kosong;

// "Kamar Melati 02", "melati02", dan "Melati 2" dianggap kamar yang sama
const samakan = (teks: string) =>
  teks.toLowerCase().replace(/^\s*kamar/, "").replace(/\d+/g, (n) => String(Number(n))).replace(/[^a-z0-9]/g, "");

type Props = {
  kamar: Kamar[];
  reservasi: Reservasi[];
  onSimpan: (r: ReservasiBaru) => boolean;
};

export function FormReservasi({ kamar, reservasi, onSimpan }: Props) {
  const dasar = useDasarReservasi();
  const [nilai, setNilai] = useState(kosong);
  const [errors, setErrors] = useState<Partial<Record<Nama | "umum", string>>>({});
  const [pilihBuka, setPilihBuka] = useState(false);
  const tutupPilih = useCallback(() => setPilihBuka(false), []);

  // Kosongkan form saat halaman ditinggalkan, supaya selalu kosong waktu dibuka lagi
  useLayoutEffect(
    () => () => {
      setNilai(kosong);
      setErrors({});
      setPilihBuka(false);
    },
    [],
  );

  const dipilih = kamar.find((k) => samakan(k.nama) === samakan(nilai.kamar));
  const masuk = bacaTanggal(nilai.checkIn);
  const keluar = bacaTanggal(nilai.checkOut);
  // Dihitung langsung saat mengetik: notifikasi hanya muncul kalau jadwalnya memang bentrok
  const bentrok =
    dipilih && masuk && keluar && keluar > masuk
      ? reservasi.find((r) => r.kamarId === dipilih.id && masuk < r.checkOut && keluar > r.checkIn)
      : undefined;

  function ubah(nama: Nama, teks: string) {
    let v = teks;
    if (nama === "jumlah") v = teks.replace(/\D/g, "").slice(0, 2);
    if (nama === "harga") {
      const angka = teks.replace(/\D/g, "").slice(0, 10);
      v = angka ? `Rp ${Number(angka).toLocaleString("id-ID")}` : "";
    }
    setNilai((s) => ({ ...s, [nama]: v }));
    setErrors((s) => ({ ...s, [nama]: "", umum: "" }));
  }

  // Kamar yang kosong di seluruh rentang tanggal yang diminta (kamar yang sedang renovasi dilewati)
  const bisaDipakai = kamar.filter((k) => k.status.trim().toLowerCase() !== "renovasi");
  const kosongDi = (kamarId: string, dari: string, ke: string) =>
    !reservasi.some((r) => r.kamarId === kamarId && dari < r.checkOut && ke > r.checkIn);
  const opsi = masuk && keluar && bentrok ? bisaDipakai.filter((k) => kosongDi(k.id, masuk, keluar)) : [];

  // Periksa isian lalu simpan. pilihan = kamar dan harga dari jendela "Pilih Kamar Lain"
  function kirim(target: Kamar | undefined, isi: typeof kosong) {
    const nama = isi.nama.trim();
    const jumlahTamu = Number(isi.jumlah);
    const harga = Number(isi.harga.replace(/\D/g, ""));
    const salah: typeof errors = {};
    if (!nama) salah.nama = "Nama tamu wajib diisi";
    if (!target) salah.kamar = salahKamar;
    if (!masuk) salah.checkIn = salahTanggal;
    if (!keluar) salah.checkOut = salahTanggal;
    else if (masuk && keluar <= masuk) salah.checkOut = "Check-out harus setelah check-in";
    if (!jumlahTamu) salah.jumlah = "Jumlah tamu minimal 1";
    if (!harga) salah.harga = "Harga wajib diisi";
    setErrors(salah);
    if (Object.keys(salah).length || !target || !masuk || !keluar) return;

    const berhasil = onSimpan({
      nama,
      kamarId: target.id,
      checkIn: masuk,
      checkOut: keluar,
      jumlahTamu,
      harga,
      catatan: isi.catatan.trim(),
    });
    if (!berhasil) setErrors({ umum: "Gagal menyimpan: penyimpanan browser penuh atau diblokir" });
  }

  function simpan(e: FormEvent) {
    e.preventDefault();
    if (bentrok) return setPilihBuka(true);
    kirim(dipilih, nilai);
  }

  // Kalau isian lain sudah lengkap, reservasi langsung disimpan. Kalau belum, kamarnya diisikan ke form
  function konfirmasi(k: Kamar) {
    const isi = { ...nilai, kamar: k.nama, harga: `Rp ${k.harga.toLocaleString("id-ID")}` };
    setNilai(isi);
    setPilihBuka(false);
    kirim(k, isi);
  }

  const gaya = (nama: Nama) =>
    `w-full rounded-[9px] border bg-[#f2f8f7] px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/40 ${
      errors[nama] ? "border-red-600" : "border-brand-line"
    }`;

  const field = (nama: Nama) => ({
    id: `reservasi-${nama}`,
    value: nilai[nama],
    autoComplete: "off",
    "aria-invalid": !!errors[nama],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => ubah(nama, e.target.value),
  });

  const salahKamar = `Ketik salah satu: ${kamar.map((k) => k.nama).join(", ")}`;
  const salahTanggal = "Lengkapi tanggal, bulan, dan tahun";

  // Setelah selesai diketik, isian dirapikan. Kalau tidak dikenali, langsung diberi tahu
  // (kalau tidak, notifikasi bentrok tidak bisa dihitung)
  const rapikan = (nama: "kamar" | "checkIn" | "checkOut") => () => {
    if (!nilai[nama].trim()) return;
    const iso = nama === "kamar" ? null : bacaTanggal(nilai[nama]);
    const hasil = nama === "kamar" ? dipilih?.nama : iso && formatTanggal(iso, "short");
    if (hasil) ubah(nama, hasil);
    else setErrors((s) => ({ ...s, [nama]: nama === "kamar" ? salahKamar : salahTanggal }));
  };

  const isian = (nama: Nama, label: string, tambahan: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`reservasi-${nama}`} className="mb-0.5 block text-[13px] font-bold">{label}</label>
      <input
        {...field(nama)}
        {...tambahan}
        className={`h-[43px] ${gaya(nama)}`}
      />
      {errors[nama] && <p className="mt-1 text-xs text-red-600">{errors[nama]}</p>}
    </div>
  );

  return (
    <>
      {bentrok && dipilih && (
        <div role="alert" className="mt-6 flex min-h-[42px] items-center gap-2.5 bg-[#fee2e2] px-4 py-2 text-sm font-bold text-[#dc2626]">
          <IkonPeringatan className="size-[18px] shrink-0" />
          <p>
            Jadwal bentrok: Kamar {dipilih.nama} sudah dipesan {formatRentang(bentrok.checkIn, bentrok.checkOut)}. Pilih kamar
            atau tanggal lain.
          </p>
        </div>
      )}

      <form onSubmit={simpan} noValidate className="mt-6 rounded-2xl bg-white px-5 pt-[17px] pb-2.5">
        <h2 className="mb-2 flex items-center gap-2.5 text-base font-bold text-shadow-figma">
          <IkonUbah className="size-[17px]" /> Detail Reservasi
        </h2>

        <div className="grid gap-x-4 gap-y-[19px] sm:grid-cols-2">
          {isian("nama", "Nama Tamu")}
          {isian("kamar", "Kamar", { onBlur: rapikan("kamar") })}
          {isian("checkIn", "Tanggal Check-In", { onBlur: rapikan("checkIn") })}
          {isian("checkOut", "Tanggal Check-Out", { onBlur: rapikan("checkOut") })}
          {isian("jumlah", "Jumlah Tamu", { inputMode: "numeric" })}
          {isian("harga", "Harga / Malam", { inputMode: "numeric" })}
          <div className="sm:col-span-2">
            <label htmlFor="reservasi-catatan" className="mb-1 block text-[13px] font-bold">Catatan Tambahan</label>
            <textarea {...field("catatan")} className={`block h-[114px] resize-y py-3 ${gaya("catatan")}`} />
          </div>
        </div>

        {errors.umum && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{errors.umum}</p>}

        <div className="mt-[17px] flex flex-wrap gap-[13px]">
          <button
            type={bentrok ? "button" : "submit"}
            key={bentrok ? "lain" : "simpan"}
            onClick={bentrok ? () => setPilihBuka(true) : undefined}
            className="h-[42px] min-w-[148px] rounded-lg bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            {bentrok ? "Pilih Kamar Lain" : "Simpan Reservasi"}
          </button>
          <Link
            href={dasar}
            className="flex h-[43px] w-[77px] items-center justify-center rounded-lg border border-brand-line bg-white text-sm font-semibold text-muted shadow-figma text-shadow-figma hover:bg-brand-soft"
          >
            Batal
          </Link>
        </div>
      </form>

      {pilihBuka && bentrok && dipilih && masuk && keluar && (
        <PilihKamarLain
          nama={nilai.nama.trim()}
          jumlah={nilai.jumlah}
          masuk={masuk}
          keluar={keluar}
          kamarDiminta={dipilih}
          opsi={opsi}
          reservasi={reservasi}
          onKonfirmasi={konfirmasi}
          onPakaiTanggal={(dari, ke) => {
            setNilai((s) => ({ ...s, checkIn: formatTanggal(dari, "short"), checkOut: formatTanggal(ke, "short") }));
            setErrors({});
            setPilihBuka(false);
          }}
          onTutup={tutupPilih}
        />
      )}
    </>
  );
}
