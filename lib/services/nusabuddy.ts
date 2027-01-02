// Jawaban NusaBuddy. Sementara hanya dari data penginapan (bukan AI);
// backend mengganti isi tanya() dengan panggilan ke AI Agent.

import { bacaPenginapan } from "@/lib/data/penginapan";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { baca } from "@/lib/penyimpanan";

export async function tanya(pesan: string): Promise<string> {
  const p = bacaPenginapan()[0];
  if (!p) return "Belum ada penginapan yang terdaftar, jadi aku belum punya informasinya.";
  const q = pesan.toLowerCase();
  const kamar = baca(KUNCI_KAMAR, kamarAwal);
  const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  if (/harga|tarif|berapa/.test(q)) return kamar.map((k) => `${k.nama}: ${rp(k.harga)} per malam`).join("\n");
  if (/fasilitas|wifi|ac\b|tv|kasur|ranjang/.test(q)) return kamar.map((k) => `${k.nama}: ${k.deskripsi}`).join("\n");
  if (/kamar|tersedia|kosong/.test(q)) return kamar.map((k) => `${k.nama} (${k.tipe}): ${k.status}`).join("\n");
  if (/alamat|lokasi|dimana|di mana/.test(q)) return `${p.nama} ada di ${p.alamat}.`;
  return "Saat ini aku baru bisa menjawab soal harga, kamar, fasilitas, dan lokasi penginapan. Info wisata dan belanja menyusul setelah AI tersambung.";
}
