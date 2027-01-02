// Log aktivitas. Sementara di localStorage (kosong di awal); jangan simpan kode akses atau data rahasia.

import { baca } from "@/lib/penyimpanan";

export const KUNCI_AKTIVITAS = "nusastay-aktivitas";

export type Aktivitas = {
  id: string;
  ref: string; // penghubung ke kamar atau reservasi
  waktu: string; // ISO lengkap
  workflow: "Analisis harga" | "Reservasi & akses";
  status: "Menunggu approval" | "Berhasil" | "Ditolak" | "Gagal";
  langkah: string[];
  durasi: number; // milidetik
};

export const bacaAktivitas = () => baca<Aktivitas>(KUNCI_AKTIVITAS, []);

/** Entri yang masih menunggu untuk ref yang sama diperbarui; selain itu dibuat entri baru */
export function catat(isi: Omit<Aktivitas, "id" | "waktu" | "durasi">, mulai = performance.now()) {
  try {
    const daftar = bacaAktivitas();
    const lama = daftar.find((a) => a.ref === isi.ref && a.status === "Menunggu approval");
    const baru: Aktivitas = {
      ...isi,
      id: lama?.id ?? `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      waktu: new Date().toISOString(),
      durasi: Math.round(performance.now() - mulai),
    };
    localStorage.setItem(KUNCI_AKTIVITAS, JSON.stringify([baru, ...daftar.filter((a) => a !== lama)].slice(0, 200)));
  } catch {
    // Log gagal disimpan tidak boleh membatalkan aksi utamanya
  }
}
