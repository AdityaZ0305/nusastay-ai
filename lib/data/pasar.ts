// Tanggal memakai format YYYY-MM-DD.

import { baca } from "../penyimpanan";

export type Libur = { tanggal: string; nama: string; jenis: "Libur nasional" | "Event lokal" };
export type HargaKompetitor = { penginapan: string; harga: number; tanggal: string };

export const KUNCI_LIBUR = "nusastay-libur";
export const KUNCI_KOMPETITOR = "nusastay-kompetitor";

// Tabel mulai kosong: isinya hanya data yang diimpor
export const liburAwal: Libur[] = [];
export const kompetitorAwal: HargaKompetitor[] = [];

export const bacaLibur = () => baca(KUNCI_LIBUR, liburAwal);
export const bacaKompetitor = () => baca(KUNCI_KOMPETITOR, kompetitorAwal);
