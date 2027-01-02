// MODE DEMO: akun tamu disimpan di browser. Backend mengganti isi fungsi-fungsi ini.
// Sandi hanya diacak sederhana, BUKAN pengamanan sungguhan.

import { baca } from "@/lib/penyimpanan";

const KUNCI_AKUN = "nusastay-akun-tamu";
const KUNCI_SESI = "nusastay-tamu";

type Akun = { email: string; hp: string; sandi: string };

const rapiEmail = (e: string) => e.trim().toLowerCase();
const rapiHp = (h: string) => h.replace(/[\s-]/g, "").replace(/^(\+?62)/, "0");
const acak = (teks: string) =>
  [...teks].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(16);

export async function daftarTamu(email: string, hp: string, sandi: string) {
  const akun = baca<Akun>(KUNCI_AKUN, []);
  const baru = { email: rapiEmail(email), hp: rapiHp(hp), sandi: acak(sandi) };
  if (akun.some((a) => a.email === baru.email)) throw new Error("Email ini sudah terdaftar. Silakan masuk.");
  localStorage.setItem(KUNCI_AKUN, JSON.stringify([...akun, baru]));
  sessionStorage.setItem(KUNCI_SESI, baru.email);
}

export async function masukTamu(email: string, hp: string, sandi: string) {
  const a = baca<Akun>(KUNCI_AKUN, []).find((x) => x.email === rapiEmail(email));
  if (!a || a.hp !== rapiHp(hp) || a.sandi !== acak(sandi)) throw new Error("Email, nomor HP, atau kata sandi salah");
  sessionStorage.setItem(KUNCI_SESI, a.email);
}

export function tamuAktif() {
  const email = sessionStorage.getItem(KUNCI_SESI);
  return baca<Akun>(KUNCI_AKUN, []).find((a) => a.email === email) ?? null;
}

export const keluarTamu = () => sessionStorage.removeItem(KUNCI_SESI);
