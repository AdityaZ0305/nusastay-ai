"use client";

import Link from "next/link";
import { catat } from "@/lib/data/aktivitas";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { IkonFaktor } from "@/components/pasar/IkonFaktor";
import { IkonHargaKompetitor } from "@/components/pasar/icons";
import { Jendela } from "@/components/pasar/Jendela";
import { IkonKasur } from "@/components/properti/icons";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { bacaKompetitor, bacaLibur } from "@/lib/data/pasar";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { KUNCI_APPROVAL_HARGA, KUNCI_KEPUTUSAN, susunRekomendasi, type Kelengkapan } from "@/lib/data/rekomendasi";
import { bacaReservasi } from "@/lib/data/reservasi";
import { baca } from "@/lib/penyimpanan";
import { formatRentangPanjang, formatTanggal, hariIni } from "@/lib/tanggal";

const WARNA: Record<Kelengkapan, string> = {
  Lengkap: "bg-[#dcfce7] text-[#16a34a]",
  Sebagian: "bg-[#fef3c7] text-[#d97706]",
  "Tidak lengkap": "bg-[#fee2e2] text-[#dc2626]",
};

const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function RekomendasiPage() {
  const [data, setData] = useState<ReturnType<typeof susunRekomendasi> | null>(null);
  const [pesan, setPesan] = useState<{ judul: string; isi: string } | null>(null);
  const router = useRouter();
  const tutup = useCallback(() => setPesan(null), []);

  useEffect(() => {
    setData(susunRekomendasi(baca(KUNCI_KAMAR, kamarAwal), bacaReservasi(), bacaLibur(), bacaKompetitor(), hariIni()));
  }, []);

  useLayoutEffect(() => () => setPesan(null), []);

  function ajukan() {
    const usulan = data?.baris.filter((b) => b.rekomendasi !== b.harga) ?? [];
    if (!usulan.length) {
      setPesan({ judul: "Belum Ada Perubahan", isi: "Tidak ada harga yang perlu diajukan. Lengkapi dulu data di halaman Data Pasar." });
      return;
    }
    try {
      localStorage.setItem(KUNCI_APPROVAL_HARGA, JSON.stringify(usulan));
      localStorage.removeItem(KUNCI_KEPUTUSAN); // usulan baru: status kembali menunggu
      for (const b of data!.baris.filter((x) => x.rekomendasi !== x.harga))
        catat({ ref: `harga-${b.id}`, workflow: "Analisis harga", status: "Menunggu approval", langkah: ["Baca", "Hitung", "Draf"] });
    } catch {
      setPesan({ judul: "Gagal Mengajukan", isi: "Penyimpanan browser penuh atau diblokir." });
      return;
    }
    setPesan({ judul: "Diajukan ke Approval", isi: `${usulan.length} usulan harga menunggu persetujuan pemilik. Harga kamar belum berubah.` });
  }

  const faktor = data && [
    { judul: `Okupansi proyeksi ${data.okupansi}%`, isi: "7 hari ke depan" },
    {
      judul: data.libur.length ? [...new Set(data.libur.map((l) => l.nama))].slice(0, 3).join(", ") : "Libur & event",
      isi: !data.libur.length
        ? "Belum ada data untuk 30 hari ke depan"
        : data.libur.length === 1
          ? formatTanggal(data.libur[0].tanggal)
          : formatRentangPanjang(data.libur[0].tanggal, data.libur[data.libur.length - 1].tanggal),
    },
    { judul: "Harga kompetitor", isi: data.rataRata ? `Rata-rata ${rupiah(data.rataRata)}` : "Belum ada data untuk 30 hari ke depan" },
  ];

  const judulBagian = "flex items-center gap-2.5 text-base font-bold text-shadow-figma";

  return (
    <div className="text-ink lg:mr-[14px]">
      <header className="flex flex-wrap items-start justify-between gap-3 pt-2 lg:mr-[11px]">
        <div className="max-w-[870px] min-w-0 flex-1 basis-[320px]">
          <h1 className="flex items-center gap-2.5 text-[30px] leading-10 font-bold text-shadow-figma">
            <IkonHargaKompetitor className="size-8" /> Rekomendasi Harga
          </h1>
          <p className="text-sm leading-[17px] text-shadow-figma">
            AI agent Nusa Stay mencari dan menyediakan rekomendasi harga terbaik untuk penginapan micro Anda berdasarkan analisis
            data harga para kompetitor, hari-hari tertentu, event, dan lain-lain.
          </p>
        </div>
        <div className="flex items-center gap-[18px] lg:mt-[11px]">
          <TombolNotifikasi />
          <button
            type="button"
            onClick={ajukan}
            className="h-[41px] rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma hover:bg-brand-dark"
          >
            Ajukan ke Approval
          </button>
        </div>
      </header>

      <section className="mt-7">
        <h2 className={judulBagian}>
          <IkonKasur className="size-7" /> Harga Per Kamar
        </h2>
        <div className="mt-3 overflow-x-auto lg:ml-7">
          <table className="w-full min-w-[620px] table-fixed text-center text-sm">
            <thead className="text-xs text-shadow-figma">
              <tr className="h-[40px] border-b border-ink">
                <th className="w-[12%] font-bold">Kamar</th>
                <th className="font-bold">Harga saat ini</th>
                <th className="font-bold">Rekomendasi</th>
                <th className="font-bold">Perubahan</th>
                <th className="font-bold">Kelengkapan data</th>
              </tr>
            </thead>
            <tbody>
              {data?.baris.map((b) => (
                <tr key={b.id} onClick={() => router.push(`/dashboard/approval?kamar=${b.id}`)} className="h-[52px] cursor-pointer hover:bg-brand-soft">
                  <td className="font-bold">
                    <Link href={`/dashboard/approval?kamar=${b.id}`} onClick={(e) => e.stopPropagation()}>{b.nama}</Link>
                  </td>
                  <td>{rupiah(b.harga)}</td>
                  <td>{rupiah(b.rekomendasi)}</td>
                  <td>{b.perubahan > 0 ? `+${b.perubahan}` : b.perubahan}%</td>
                  <td>
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs leading-[15px] font-bold ${WARNA[b.kelengkapan]}`}>
                      {b.kelengkapan}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14">
        <h2 className={judulBagian}>
          <IkonFaktor className="size-[31px]" /> Faktor Penentu
        </h2>
        <ul className="mt-4 space-y-5 pl-[33px]">
          {faktor?.map((f, i) => (
            <li key={i}>
              <p className="text-sm font-bold">{f.judul}</p>
              <p className="text-xs">{f.isi}</p>
            </li>
          ))}
        </ul>
      </section>

      {pesan && (
        <Jendela judul={pesan.judul} tombol="Tutup" onTutup={tutup}>
          <p>{pesan.isi}</p>
        </Jendela>
      )}
    </div>
  );
}
