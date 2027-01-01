// Tanggal memakai format YYYY-MM-DD.

import { baca } from "../penyimpanan";

export type Libur = { tanggal: string; nama: string; jenis: "Libur nasional" | "Event lokal" };
export type HargaKompetitor = { penginapan: string; harga: number; tanggal: string };

export const KUNCI_LIBUR = "nusastay-libur";
export const KUNCI_KOMPETITOR = "nusastay-kompetitor";

// Tabel mulai kosong: isinya hanya data yang diimpor
export const liburAwal: Libur[] = [];
export const kompetitorAwal: HargaKompetitor[] = [];

// Versi lama menyimpan data contoh di browser; buang supaya tidak muncul lagi
const CONTOH = new Set([
  "2026-12-25|Hari Natal",
  "2026-12-27|Festival Pantai Kuta",
  "2027-01-01|Tahun Baru",
  "2026-12-25|Pondok Asri",
  "2026-12-25|Griya Kuta",
  "2026-12-25|Homestay Lestari",
]);
export const bacaLibur = () => baca(KUNCI_LIBUR, liburAwal).filter((l) => !CONTOH.has(`${l.tanggal}|${l.nama}`));
export const bacaKompetitor = () =>
  baca(KUNCI_KOMPETITOR, kompetitorAwal).filter((k) => !CONTOH.has(`${k.tanggal}|${k.penginapan}`));
