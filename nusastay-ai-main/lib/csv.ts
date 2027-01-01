import type { HargaKompetitor, Libur } from "./data/pasar";
import { bacaTanggal } from "./tanggal";

export type Salah = { baris: number; alasan: string };
export type HasilCsv =
  | { jenis: "kompetitor"; data: HargaKompetitor[]; salah: Salah[] }
  | { jenis: "libur"; data: Libur[]; salah: Salah[] };

// Memecah satu baris CSV; mendukung isian bertanda kutip
function pecah(baris: string, pemisah: string) {
  const hasil: string[] = [];
  let isi = "";
  let kutip = false;
  for (let i = 0; i < baris.length; i++) {
    const c = baris[i];
    if (c === '"') {
      if (kutip && baris[i + 1] === '"') { isi += '"'; i++; }
      else kutip = !kutip;
    } else if (c === pemisah && !kutip) {
      hasil.push(isi.trim());
      isi = "";
    } else isi += c;
  }
  return [...hasil, isi.trim()];
}

/**
 * Kolom yang dikenali:
 *   harga kompetitor  : penginapan, harga, tanggal
 *   hari libur & event: tanggal, nama, jenis
 * Pemisah boleh koma atau titik koma (bawaan Excel Indonesia).
 * Nomor baris mengikuti Excel: judul kolom adalah baris 1.
 */
export function bacaCsv(teks: string): HasilCsv | null {
  const semua = teks.replace(/^\uFEFF/, "").split(/\r?\n/);
  const pemisah = semua[0].includes(";") ? ";" : ",";
  const judul = pecah(semua[0], pemisah).map((k) => k.toLowerCase());
  const kolom = (nama: string) => judul.indexOf(nama);
  const ada = (...nama: string[]) => nama.every((n) => kolom(n) >= 0);
  const jenis = ada("penginapan", "harga", "tanggal") ? "kompetitor" : ada("tanggal", "nama", "jenis") ? "libur" : null;
  if (!jenis) return null;

  const salah: Salah[] = [];
  const kompetitor: HargaKompetitor[] = [];
  const libur: Libur[] = [];

  semua.slice(1).forEach((baris, i) => {
    if (!baris.replace(/[;,\s]/g, "")) return;
    const sel = pecah(baris, pemisah);
    const ambil = (nama: string) => sel[kolom(nama)] ?? "";
    const gagal = (alasan: string) => { salah.push({ baris: i + 2, alasan }); };
    const tanggal = bacaTanggal(ambil("tanggal"));
    if (!tanggal) return gagal("format tanggal tidak valid");

    if (jenis === "kompetitor") {
      const penginapan = ambil("penginapan");
      const harga = Number(ambil("harga").replace(/[.,]00$/, "").replace(/\D/g, ""));
      if (!penginapan) return gagal("nama penginapan kosong");
      if (!harga) return gagal("harga tidak valid");
      kompetitor.push({ penginapan, harga, tanggal });
    } else {
      const nama = ambil("nama");
      const j = ambil("jenis").toLowerCase();
      if (!nama) return gagal("nama kosong");
      if (!j.includes("libur") && !j.includes("event")) return gagal("jenis harus Libur nasional atau Event lokal");
      libur.push({ tanggal, nama, jenis: j.includes("libur") ? "Libur nasional" : "Event lokal" });
    }
  });

  return jenis === "kompetitor" ? { jenis, data: kompetitor, salah } : { jenis, data: libur, salah };
}
