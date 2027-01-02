"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { HeaderTamu } from "@/components/tamu/HeaderTamu";
import { JendelaKamar } from "@/components/tamu/JendelaKamar";
import { useTamu } from "@/components/tamu/useTamu";
import { bacaPenginapan, deskripsiPenginapan, type InfoPenginapan } from "@/lib/data/penginapan";
import { KUNCI_KAMAR, kamarAwal, type Kamar } from "@/lib/data/properti";
import { baca } from "@/lib/penyimpanan";

const WARNA: Record<string, string> = {
  tersedia: "bg-brand-soft text-brand-dark",
  terisi: "bg-[#fef3c7] text-[#92400e]",
  dibersihkan: "bg-[#fef3c7] text-[#92400e]",
  renovasi: "bg-[#fee2e2] text-[#991b1b]",
};

export default function PenginapanTamuPage() {
  const tamu = useTamu();
  const [info, setInfo] = useState<InfoPenginapan | null>(null);
  const [kamar, setKamar] = useState<Kamar[] | null>(null);
  const [pilihan, setPilihan] = useState<Kamar | null>(null);
  const tutup = useCallback(() => setPilihan(null), []);

  useEffect(() => {
    setInfo(bacaPenginapan()[0] ?? null);
    setKamar(baca(KUNCI_KAMAR, kamarAwal));
  }, []);
  useLayoutEffect(() => tutup, [tutup]);

  if (!tamu || !kamar) return null;

  return (
    <div className="min-h-dvh bg-[#f8fafc] text-ink">
      <HeaderTamu lengkap />
      <main className="px-3 py-7 sm:px-9">
        {!info ? (
          <p className="text-sm text-muted">
            Belum ada penginapan terdaftar. <Link href="/tamu" className="font-bold text-brand underline">Kembali</Link>
          </p>
        ) : (
          <>
            <section className="rounded-[20px] bg-linear-135 from-brand to-brand-dark px-[23px] py-6 text-white">
              <p className="text-xs font-bold uppercase">{info.alamat}</p>
              <h1 className="mt-1 text-[32px] leading-10 font-bold text-shadow-figma">{info.nama}</h1>
              <p className="mt-2 text-[15px]">{deskripsiPenginapan(info)}</p>
            </section>
            <h2 className="mt-5 text-2xl font-bold text-shadow-figma">Pilihan kamar</h2>
            <p className="text-sm">{kamar.length} kamar | Status mengikuti data pemilik.</p>
            <ul className="mt-4 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {kamar.map((k) => {
                const status = k.status.trim().toLowerCase();
                const bisa = status === "tersedia" || status === "terisi";
                return (
                  <li key={k.id} className="rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-sm">
                    <Image src={k.foto[0] ?? "/images/penginapan.jpg"} alt={k.nama} width={293} height={173} unoptimized style={{ objectPosition: k.posisiFoto }} className="h-[173px] w-full rounded-[10px] object-cover" />
                    <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-bold ${WARNA[status] ?? "bg-slate-100 text-muted"}`}>{k.status}</span>
                    <h3 className="mt-2 text-[22px] font-bold text-shadow-figma">{k.nama}</h3>
                    <p className="mt-1 text-[13px] text-slate-600">{k.tipe} · {k.deskripsi}</p>
                    <p className="mt-2 text-[17px] font-bold text-brand-dark">Rp {k.harga.toLocaleString("id-ID")} / malam</p>
                    <button
                      type="button"
                      disabled={!bisa}
                      onClick={() => setPilihan(k)}
                      className="mt-3 h-[43px] rounded-lg border border-brand-line px-5 text-sm font-semibold text-brand-dark shadow-figma hover:bg-brand-soft disabled:border-slate-200 disabled:text-muted disabled:shadow-none disabled:hover:bg-transparent"
                    >
                      Lihat detail
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </main>
      {pilihan && <JendelaKamar key={pilihan.id} kamar={pilihan} email={tamu.email} hp={tamu.hp} onTutup={tutup} />}
    </div>
  );
}
