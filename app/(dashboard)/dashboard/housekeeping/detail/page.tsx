"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DetailTugas, useTugas } from "@/components/housekeeping/DetailTugas";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";

export default function DetailTugasPage() {
  const router = useRouter();
  const semua = useTugas();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(window.location.search).get("id")), []);
  const tugas = semua?.find((t) => t.id === id);
  const kembali = () => router.push("/dashboard/housekeeping");

  return (
    <div className="text-ink lg:mr-[14px]">
      <header className="flex items-start justify-between gap-3 pt-2">
        <div>
          <h1 className="text-[30px] leading-10 font-bold text-shadow-figma">Detail Tugas</h1>
          <p className="text-sm">Kirim tugas dan pesan ke staf, lalu pantau centang pengerjaannya di sini.</p>
        </div>
        <TombolNotifikasi />
      </header>
      <div className="mt-5">
        {tugas ? (
          <DetailTugas key={tugas.id} tugas={tugas} peran="pemilik" onKembali={kembali} />
        ) : (
          <p className="text-sm text-muted">
            {semua && id !== null ? "Tugas tidak ditemukan. " : "Memuat… "}
            <button type="button" onClick={kembali} className="font-bold text-brand underline">Kembali</button>
          </p>
        )}
      </div>
    </div>
  );
}
