// Penginapan yang sudah didaftarkan pemilik. Tamu hanya bisa menemukan yang ada di sini.
// Sementara satu penginapan per browser (localStorage), menunggu database.

import { baca } from "@/lib/penyimpanan";

const KUNCI = "nusastay-penginapan";

export type InfoPenginapan = { nama: string; alamat: string; idPenginapan: string };

// Kata sandi staf sengaja tidak ikut disimpan
export function simpanPenginapan({ nama, alamat, idPenginapan }: InfoPenginapan) {
  localStorage.setItem(KUNCI, JSON.stringify([{ nama: nama.trim(), alamat: alamat.trim(), idPenginapan }]));
}

export const bacaPenginapan = () => baca<InfoPenginapan>(KUNCI, []);

export function cariPenginapan(kata: string) {
  const q = kata.trim().toLowerCase();
  return q ? bacaPenginapan().filter((p) => `${p.nama} ${p.alamat}`.toLowerCase().includes(q)) : [];
}

export const deskripsiPenginapan = (p: InfoPenginapan) =>
  `${p.nama} adalah penginapan mikro di ${p.alamat}, dengan kamar yang nyaman dan layanan resepsionis untuk membantu tamu selama menginap.`;
