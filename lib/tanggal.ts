// Tanggal disimpan sebagai teks "YYYY-MM-DD" dan dihitung dalam UTC supaya tidak bergeser karena zona waktu

const HARI_MS = 86_400_000;
const keDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
const keIso = (d: Date) => d.toISOString().slice(0, 10);

export function hariIni() {
  const d = new Date();
  return keIso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
}

export const tambahHari = (iso: string, n: number) => keIso(new Date(keDate(iso).getTime() + n * HARI_MS));
export const selisihHari = (dari: string, ke: string) => Math.round((keDate(ke).getTime() - keDate(dari).getTime()) / HARI_MS);

/** Minggu dimulai hari Minggu, mengikuti desain (20 - 26 Desember 2026) */
export const awalMinggu = (iso: string) => tambahHari(iso, -keDate(iso).getUTCDay());

export const formatTanggal = (iso: string, bulan: "long" | "short" = "long", tahun = true) =>
  keDate(iso).toLocaleDateString("id-ID", { day: "numeric", month: bulan, year: tahun ? "numeric" : undefined, timeZone: "UTC" });

export function judulMinggu(awal: string) {
  const akhir = tambahHari(awal, 6);
  const sebulan = awal.slice(0, 7) === akhir.slice(0, 7);
  return `Minggu ${sebulan ? Number(awal.slice(8)) : formatTanggal(awal)} - ${formatTanggal(akhir)}`;
}

const BULAN = ["jan", "feb", "mar", "apr", "mei", "jun", "jul", "agu", "sep", "okt", "nov", "des"];

/** Menerima "22 Des 2026", "22 Desember 2026", "22/12/2026", atau "22122026". Hasilnya "2026-12-22" atau null */
export function bacaTanggal(teks: string) {
  const t = teks.trim().toLowerCase();
  const angka = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4}|\d{2})$/.exec(t) ?? /^(\d{2})(\d{2})(\d{4})$/.exec(t);
  const huruf = /^(\d{1,2})\s+([a-z]+)\s+(\d{4}|\d{2})$/.exec(t);
  const iso8601 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  let bagian: [string, number, string];
  if (iso8601) bagian = [iso8601[3], Number(iso8601[2]), iso8601[1]];
  else if (angka) bagian = [angka[1], Number(angka[2]), angka[3]];
  else if (huruf) bagian = [huruf[1], BULAN.indexOf(huruf[2].replace("agt", "agu").slice(0, 3)) + 1, huruf[3]];
  else return null;
  const [hari, bulan] = bagian;
  const tahun = bagian[2].length === 2 ? `20${bagian[2]}` : bagian[2];
  const iso = `${tahun}-${String(bulan).padStart(2, "0")}-${hari.padStart(2, "0")}`;
  const d = keDate(iso);
  return !Number.isNaN(d.getTime()) && keIso(d) === iso ? iso : null;
}

/** "22 - 24 Des 2026", atau lengkap di kedua sisi kalau beda bulan */
export function formatRentang(dari: string, ke: string) {
  const sebulan = dari.slice(0, 7) === ke.slice(0, 7);
  return `${sebulan ? Number(dari.slice(8)) : formatTanggal(dari, "short")} - ${formatTanggal(ke, "short")}`;
}

/** Rentang lengkap, misalnya "24–26 Desember 2026" */
export function formatRentangPanjang(dari: string, ke: string) {
  if (dari.slice(0, 7) === ke.slice(0, 7)) return `${Number(dari.slice(8))}–${formatTanggal(ke)}`;
  return `${formatTanggal(dari)} – ${formatTanggal(ke)}`;
}
