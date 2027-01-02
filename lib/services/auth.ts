// MODE DEMO: tiruan backend agar UI bisa dicoba. Tidak ada autentikasi sungguhan.
// Nanti isi fungsi-fungsi ini diganti pemanggilan API/Supabase oleh anggota backend.
// Nama fungsi dibiarkan sama supaya halaman tidak perlu diubah.

import { simpanPenginapan } from "@/lib/data/penginapan";

export const KODE_DEMO = "123456";

const tunggu = () => new Promise((r) => setTimeout(r, 700));

export type Pemilik = { nama: string; bisnis: string; email: string; sandi: string; whatsapp: string };
export type Penginapan = { nama: string; alamat: string; idPenginapan: string; sandiStaf: string };

export async function daftarPemilik(data: Pemilik) {
  await tunggu();
}

export async function daftarPenginapan(data: Penginapan) {
  await tunggu();
  simpanPenginapan(data);
}

export async function masukPemilik(_email: string, _sandi: string) {
  await tunggu();
}

export async function masukStaf(_idPenginapan: string, _sandi: string) {
  await tunggu();
}

export async function kirimKode(email: string) {
  await tunggu();
  sessionStorage.setItem("nusa:reset-email", email);
  sessionStorage.removeItem("nusa:reset-ok");
}

export async function verifikasiKode(kode: string) {
  await tunggu();
  if (kode !== KODE_DEMO) throw new Error("Kode verifikasi salah");
  sessionStorage.setItem("nusa:reset-ok", "1");
}

export async function simpanSandiBaru(_sandi: string) {
  await tunggu();
  sessionStorage.removeItem("nusa:reset-email");
  sessionStorage.removeItem("nusa:reset-ok");
}
