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

/** "22/12/2026" menjadi "2026-12-22", atau null kalau tanggalnya tidak ada */
export function bacaTanggal(teks: string) {
  const cocok = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(teks);
  if (!cocok) return null;
  const iso = `${cocok[3]}-${cocok[2]}-${cocok[1]}`;
  const d = keDate(iso);
  return !Number.isNaN(d.getTime()) && keIso(d) === iso ? iso : null;
}
