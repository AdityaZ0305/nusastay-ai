// Tanggal memakai format YYYY-MM-DD.

import { catat } from "@/lib/data/aktivitas";
import { baca } from "@/lib/penyimpanan";

export const STATUS_RESERVASI = ["Pending", "Terkonfirmasi", "Check-in", "Check-out"] as const;

export type Reservasi = {
  id: string;
  nama: string;
  kamarId: string;
  checkIn: string;
  checkOut: string;
  status: (typeof STATUS_RESERVASI)[number];
  jumlahTamu?: number;
  harga?: number; // Rupiah per malam
  catatan?: string;
  tamuEmail?: string; // terisi kalau dibooking tamu lewat akunnya
};

export const KUNCI_RESERVASI = "nusastay-reservasi";
// Dipakai halaman Buat Reservasi untuk memberi tahu kalender minggu mana yang harus dibuka
export const KUNCI_BUKA_MINGGU = "nusastay-buka-minggu";

// Kalender mulai kosong: hanya reservasi yang dibuat manual yang tampil
export const reservasiAwal: Reservasi[] = [];

// Versi lama menyimpan data contoh di browser; buang supaya tidak muncul lagi
const ID_CONTOH = ["r-doni", "r-rina", "r-agus", "r-maya", "r-mina"];
export const bacaReservasi = () => baca(KUNCI_RESERVASI, reservasiAwal).filter((r) => !ID_CONTOH.includes(r.id));

export type ReservasiBaru = Omit<Reservasi, "id" | "status">;

function tulis(daftar: Reservasi[]) {
  try {
    localStorage.setItem(KUNCI_RESERVASI, JSON.stringify(daftar));
    return true;
  } catch {
    return false;
  }
}

/** Satu-satunya pintu membuat reservasi (pemilik, staf, maupun tamu): statusnya selalu Pending */
export function tambahReservasi(data: ReservasiBaru) {
  const id = `r-${Date.now()}`;
  const ok = tulis([...bacaReservasi(), { ...data, id, status: "Pending" }]);
  if (ok) catat({ ref: id, workflow: "Reservasi & akses", status: "Menunggu approval", langkah: ["Baca", "Draf"] });
  return ok;
}

export function ubahStatusReservasi(id: string, status: Reservasi["status"]) {
  const daftar = bacaReservasi().map((r) => (r.id === id ? { ...r, status } : r));
  if (!tulis(daftar)) return null;
  if (status !== "Pending")
    catat({ ref: id, workflow: "Reservasi & akses", status: "Berhasil", langkah: ["Baca", "Draf", status] });
  return daftar;
}

export function hapusReservasi(id: string) {
  const daftar = bacaReservasi().filter((r) => r.id !== id);
  if (!tulis(daftar)) return null;
  catat({ ref: id, workflow: "Reservasi & akses", status: "Ditolak", langkah: ["Baca", "Draf", "Reservasi dihapus"] });
  return daftar;
}
