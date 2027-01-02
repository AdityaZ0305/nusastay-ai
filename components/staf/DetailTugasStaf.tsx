"use client";

import { useState } from "react";
import { CEKLIS, ubahTugas, type Tugas } from "@/lib/data/housekeeping";
import { WARNA_STAF } from "./warna";

export function DetailTugasStaf({ tugas: t, tanggal, onKembali }: { tugas: Tugas; tanggal: string; onKembali: () => void }) {
  const [catatan, setCatatan] = useState(t.catatan ?? "");
  const [info, setInfo] = useState("");
  const centang = CEKLIS.map((_, i) => !!t.centang?.[i]);

  const simpan = (isi: Partial<Tugas>, sukses = "") => setInfo(ubahTugas(t.id, isi) ? sukses : "Gagal menyimpan. Coba lagi.");

  /** Sebagian dicentang = Proses, semua dicentang = Selesai */
  function ubahCentang(i: number) {
    const baru = centang.map((c, j) => (j === i ? !c : c));
    simpan({ centang: baru, status: baru.every(Boolean) ? "Selesai" : "Proses" });
  }

  const tombol = "h-[41px] rounded-lg px-4 text-sm font-semibold shadow-figma";

  return (
    <>
      <header className="rounded-[20px] bg-linear-135 from-brand to-brand-dark px-[26px] py-5 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-[32px] leading-9 font-bold text-shadow-figma">Detail Tugas</h1>
          <button type="button" onClick={onKembali} className="text-base text-brand-soft hover:underline">← Kembali ke dashboard utama</button>
        </div>
        <p className="mt-2 min-h-7 text-xl text-brand-soft">{tanggal}</p>
        <p className="mt-2 text-2xl text-brand-soft">{t.staf}</p>
      </header>

      <div className="px-2 pt-12 sm:px-[25px]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[27px] leading-8 font-bold text-shadow-figma">{t.kamar}</h2>
            <p className="text-sm text-shadow-figma">{t.jadwal.replace(".", ":")} {t.pemicu}&ensp;|&ensp;Ditugaskan kepada {t.staf.split(" ")[0]}</p>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-[13px] font-bold ${WARNA_STAF[t.status]}`}>{t.status}</span>
        </div>

        <h3 className="mt-4 text-[22px] font-bold text-shadow-figma">Panduan kebersihan</h3>
        <p className="text-sm">Gunakan daftar ini sebelum menyerahkan kamar ke resepsionis.</p>

        <h4 className="mt-5 text-base font-bold text-shadow-figma">Checklist kebersihan</h4>
        <ul className="mt-1 text-sm">
          {CEKLIS.map((c, i) => (
            <li key={c}>
              <label className="flex cursor-pointer items-start gap-2.5 py-2">
                <input
                  type="checkbox"
                  checked={centang[i]}
                  onChange={() => ubahCentang(i)}
                  className="mt-0.5 size-4 shrink-0 appearance-none rounded-full border-[1.5px] border-brand checked:bg-brand checked:shadow-[inset_0_0_0_2px_white]"
                />
                {c}
              </label>
            </li>
          ))}
        </ul>

        <h4 className="mt-3 text-sm font-bold text-brand">Catatan serah terima</h4>
        <p className="mt-1 text-sm text-slate-600">
          {t.pesan || "Laporkan barang tertinggal atau kerusakan kepada resepsionis sebelum menutup tugas."}
        </p>
        <label className="mt-3 block max-w-xl text-sm font-bold">
          Catatan untuk pemilik
          <textarea
            rows={2}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            onBlur={() => catatan.trim() !== (t.catatan ?? "") && simpan({ catatan: catatan.trim() }, "Catatan tersimpan.")}
            className="mt-1 block w-full rounded-lg border border-brand-line bg-white p-3 font-normal"
          />
        </label>
        {info && <p role="status" className="mt-2 text-sm text-brand">{info}</p>}

        <div className="mt-5 flex flex-wrap gap-2.5">
          {t.status === "Belum" && (
            <button type="button" onClick={() => simpan({ status: "Proses" })} className={`${tombol} bg-brand text-white hover:bg-brand-dark`}>
              Mulai tugas
            </button>
          )}
          {t.status === "Proses" && (
            <button
              type="button"
              onClick={() => simpan({ status: "Selesai", centang: CEKLIS.map(() => true), catatan: catatan.trim() }, "Tugas ditandai selesai.")}
              className={`${tombol} bg-brand text-white hover:bg-brand-dark`}
            >
              Tandai selesai
            </button>
          )}
          <button type="button" onClick={onKembali} className={`${tombol} border border-slate-200 bg-white text-brand hover:bg-brand-soft`}>
            Kembali ke daftar
          </button>
        </div>
      </div>
    </>
  );
}
