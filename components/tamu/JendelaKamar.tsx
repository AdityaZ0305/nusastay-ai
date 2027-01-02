"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { TextField } from "@/components/ui/TextField";
import type { Kamar } from "@/lib/data/properti";
import { bacaReservasi, tambahReservasi } from "@/lib/data/reservasi";
import { bacaTanggal, hariIni } from "@/lib/tanggal";

const kosong = { nama: "", checkIn: "", checkOut: "", jumlah: "" };

/** Detail kamar dan form booking tamu. Hasilnya masuk kalender pemilik berstatus Pending */
export function JendelaKamar({ kamar, email, hp, onTutup }: { kamar: Kamar; email: string; hp: string; onTutup: () => void }) {
  const [isi, setIsi] = useState(kosong);
  const [salah, setSalah] = useState("");
  const [selesai, setSelesai] = useState(false);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => e.key === "Escape" && onTutup();
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  const field = (nama: keyof typeof kosong) => ({
    value: isi[nama],
    autoComplete: "off",
    onChange: (e: { target: { value: string } }) => {
      setIsi((s) => ({ ...s, [nama]: nama === "jumlah" ? e.target.value.replace(/\D/g, "").slice(0, 2) : e.target.value }));
      setSalah("");
    },
  });

  function kirim(e: FormEvent) {
    e.preventDefault();
    const masuk = bacaTanggal(isi.checkIn);
    const keluar = bacaTanggal(isi.checkOut);
    if (!isi.nama.trim()) return setSalah("Nama wajib diisi");
    if (!masuk || !keluar) return setSalah("Tulis tanggal lengkap, misalnya 22/12/2027");
    if (masuk < hariIni()) return setSalah("Check-in tidak boleh sebelum hari ini");
    if (keluar <= masuk) return setSalah("Check-out harus setelah check-in");
    if (!Number(isi.jumlah)) return setSalah("Jumlah tamu minimal 1");
    if (bacaReservasi().some((r) => r.kamarId === kamar.id && masuk < r.checkOut && keluar > r.checkIn))
      return setSalah("Kamar sudah dipesan pada tanggal itu. Pilih tanggal atau kamar lain.");
    const ok = tambahReservasi({
      nama: isi.nama.trim(),
      kamarId: kamar.id,
      checkIn: masuk,
      checkOut: keluar,
      jumlahTamu: Number(isi.jumlah),
      harga: kamar.harga,
      catatan: `Booking tamu · ${email} · ${hp}`,
      tamuEmail: email,
    });
    if (ok) setSelesai(true);
    else setSalah("Gagal menyimpan. Coba lagi.");
  }

  const tombol = "h-10 rounded-lg px-4 text-sm font-semibold shadow-figma";

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/30 p-3">
      <div role="dialog" aria-modal="true" aria-label={`Detail ${kamar.nama}`} className="max-h-full w-full max-w-[560px] overflow-y-auto rounded-2xl border border-brand-line bg-white p-5 text-ink shadow-figma">
        <Image src={kamar.foto[0] ?? "/images/penginapan.jpg"} alt={kamar.nama} width={520} height={240} unoptimized className="h-[200px] w-full rounded-[10px] object-cover" />
        <h2 className="mt-3 text-2xl font-bold text-shadow-figma">{kamar.nama}</h2>
        <p className="text-sm text-slate-600">{kamar.tipe} · {kamar.deskripsi}</p>
        <p className="mt-1 font-bold text-brand-dark">Rp {kamar.harga.toLocaleString("id-ID")} / malam</p>

        {selesai ? (
          <>
            <p role="status" className="mt-3 rounded-lg bg-[#f2f8f7] p-3 text-sm">
              Booking terkirim dengan status <b>Pending</b>. Tunggu konfirmasi dari penginapan.
            </p>
            <div className="mt-3 flex gap-3">
              <Link href="/tamu/reservasi" className={`${tombol} inline-flex items-center bg-brand text-white`}>Lihat reservasi saya</Link>
              <button type="button" onClick={onTutup} className={`${tombol} border border-brand-line`}>Tutup</button>
            </div>
          </>
        ) : (
          <form onSubmit={kirim} noValidate className="mt-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Nama Lengkap" {...field("nama")} />
              <TextField label="Jumlah Tamu" inputMode="numeric" {...field("jumlah")} />
              <TextField label="Tanggal Check-in" {...field("checkIn")} />
              <TextField label="Tanggal Check-out" {...field("checkOut")} />
            </div>
            {salah && <p role="alert" className="mt-2 text-sm text-red-600">{salah}</p>}
            <div className="mt-4 flex gap-3">
              <button type="submit" className={`${tombol} bg-brand text-white hover:bg-brand-dark`}>Booking</button>
              <button type="button" onClick={onTutup} className={`${tombol} border border-brand-line`}>Batal</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
