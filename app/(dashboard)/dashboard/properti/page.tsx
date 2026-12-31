"use client";

import { useCallback, useState } from "react";
import { FormKamar } from "@/components/properti/FormKamar";
import { IkonKamar, IkonKasur } from "@/components/properti/icons";
import { KartuKamar } from "@/components/properti/KartuKamar";
import { TabelStaf } from "@/components/properti/TabelStaf";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { kamarAwal, type Kamar } from "@/lib/data/properti";

// Disimpan di memori supaya kamar baru tidak hilang saat pindah halaman (hilang saat refresh)
let simpanan = kamarAwal;

export default function PropertiPage() {
  const [daftar, setDaftar] = useState(simpanan);
  // undefined = form tertutup, null = tambah baru, Kamar = edit
  const [form, setForm] = useState<Kamar | null | undefined>(undefined);
  const tutup = useCallback(() => setForm(undefined), []);

  function simpan(k: Kamar) {
    simpanan = daftar.some((d) => d.id === k.id) ? daftar.map((d) => (d.id === k.id ? k : d)) : [...daftar, k];
    setDaftar(simpanan);
    tutup();
  }

  return (
    <div className="text-ink lg:pr-5">
      <header className="pt-[3px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2.5 text-[30px] leading-10 font-bold text-shadow-figma">
            <IkonKasur className="h-7 w-10" /> Properti &amp; Kamar
          </h1>
          <div className="flex items-center gap-3 lg:mr-4">
            <TombolNotifikasi />
            <button
              type="button"
              onClick={() => setForm(null)}
              className="h-[41px] rounded-[10px] bg-brand px-5 text-sm font-semibold text-white shadow-figma transition hover:bg-brand-dark"
            >
              Tambah Kamar
            </button>
          </div>
        </div>
        <p className="mt-2.5 ml-1 text-[13px] text-shadow-figma">
          Kelola kamar penginapanmu dan para staf menggunakan Nusa Stay App. Klik tipe kamar untuk edit deskripsi dan status
          kamarnya / tambahkan kamar baru
        </p>
      </header>

      <section className="mt-5">
        <h2 className="mb-2.5 ml-3.5 flex items-center gap-2 text-base font-semibold text-shadow-figma">
          <IkonKamar className="size-[22px] text-black" /> Kamar
        </h2>
        <div className="grid gap-[17px] sm:grid-cols-2 xl:grid-cols-4">
          {daftar.map((k) => (
            <KartuKamar key={k.id} kamar={k} onEdit={() => setForm(k)} />
          ))}
        </div>
      </section>

      <div className="mt-[25px]">
        <TabelStaf />
      </div>

      {form !== undefined && (
        <FormKamar
          kamar={form}
          namaTerpakai={daftar.filter((d) => d.id !== form?.id).map((d) => d.nama)}
          onSimpan={simpan}
          onBatal={tutup}
        />
      )}
    </div>
  );
}
