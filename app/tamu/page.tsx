"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { HeaderTamu, TOMBOL_TAMU } from "@/components/tamu/HeaderTamu";
import { useTamu } from "@/components/tamu/useTamu";
import { cariPenginapan, deskripsiPenginapan, type InfoPenginapan } from "@/lib/data/penginapan";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { baca } from "@/lib/penyimpanan";

type Hasil = { kata: string; daftar: InfoPenginapan[]; tipe: number; mulai: number };

export default function TamuPage() {
  const tamu = useTamu();
  const [kata, setKata] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);
  // Pencarian selalu kosong saat halaman dibuka lagi
  useLayoutEffect(
    () => () => {
      setKata("");
      setHasil(null);
    },
    [],
  );

  function cari(e: FormEvent) {
    e.preventDefault();
    if (!kata.trim()) return setHasil(null);
    const kamar = baca(KUNCI_KAMAR, kamarAwal);
    setHasil({
      kata: kata.trim(),
      daftar: cariPenginapan(kata),
      tipe: new Set(kamar.map((k) => k.tipe)).size,
      mulai: kamar.length ? Math.min(...kamar.map((k) => k.harga)) : 0,
    });
  }

  if (!tamu) return null;

  return (
    <div className="flex min-h-dvh flex-col bg-[#f8fafc]">
      <HeaderTamu lengkap={!!hasil?.daftar.length} />
      <main className="m-3 flex-1 rounded-[20px] bg-linear-135 from-brand to-brand-dark px-3 py-7 text-center text-white sm:mx-9 sm:px-8">
        <h1 className="mx-auto max-w-[1280px] text-2xl font-bold text-shadow-figma sm:text-[32px] sm:leading-[43px]">
          Selamat Datang, cari nama penginapanmu untuk melakukan booking dan cek reservasi Anda !
        </h1>
        <p className="mt-2 text-base font-bold text-shadow-figma sm:text-2xl">
          Bingung mau nanya tentang info penginapan, destinasi wisata sekitar, atau tempat belanja ?
          <br />
          Yuk, kamu bisa ngobrol bareng NusaBuddy ! Klik tombolnya untuk mulai percakapan Anda.
        </p>
        <p role="status" className="mt-12 min-h-6 text-sm">
          {hasil && `${hasil.daftar.length} hasil untuk “${hasil.kata}”`}
        </p>
        <form onSubmit={cari} role="search" className="mt-6 flex flex-wrap gap-3">
          <input
            aria-label="Nama penginapan"
            value={kata}
            onChange={(e) => setKata(e.target.value)}
            placeholder="Ketik nama penginapanmu"
            autoComplete="off"
            className="h-[41px] min-w-0 flex-1 basis-[240px] rounded-lg border border-brand-line bg-[#f2f8f7] px-3.5 text-sm text-ink placeholder:text-ink outline-none focus:ring-2 focus:ring-brand-soft"
          />
          <button type="submit" className="h-[41px] w-[98px] rounded-lg border border-brand-line bg-[#f2f8f7] font-bold text-brand-dark shadow-figma hover:bg-brand-soft">
            Cari
          </button>
        </form>

        {hasil && hasil.daftar.length === 0 && (
          <p className="mt-2 rounded-lg bg-white p-5 text-sm text-muted">Penginapan belum terdaftar di Nusa Stay.</p>
        )}
        {hasil?.daftar.map((p) => (
          <article key={p.idPenginapan} className="mt-2 flex flex-col gap-5 bg-white p-[19px] text-left text-ink md:flex-row">
            <Image src="/images/penginapan.jpg" alt="" width={330} height={235} unoptimized className="h-[235px] w-full rounded-[10px] object-cover md:w-[330px]" />
            <div className="min-w-0 flex-1">
              <span className="inline-block bg-[#f2f8f7] px-2.5 py-1.5 text-xs font-bold text-brand-dark uppercase">{p.alamat}</span>
              <h2 className="mt-2 text-3xl font-bold text-shadow-figma">{p.nama}</h2>
              <p className="mt-2">{deskripsiPenginapan(p)}</p>
              <p className="mt-2 text-[15px] font-bold text-brand-dark">
                {hasil.tipe} tipe kamar&emsp;Mulai Rp {hasil.mulai.toLocaleString("id-ID")} / malam
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/tamu/penginapan" className="flex h-[41px] items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark">
                  Lihat penginapan
                </Link>
                <Link href="/tamu/nusabuddy" className={`${TOMBOL_TAMU} h-[41px]!`}>Tanya tentang penginapan</Link>
              </div>
            </div>
          </article>
        ))}
      </main>
    </div>
  );
}
