// Tugas housekeeping. Sementara di localStorage; halaman staf (/tugas) dan backend nanti
// memakai fungsi yang sama: bacaTugas, tugaskan, dan ubahStatusTugas.

import { baca } from "@/lib/penyimpanan";
import { hariIni } from "@/lib/tanggal";
import { KUNCI_KAMAR, daftarStaf, kamarAwal } from "./properti";
import { bacaReservasi } from "./reservasi";

export const JAM_CHECK_OUT = 12; // siang
export const KUNCI_TUGAS = "nusastay-tugas";
export const ACARA_TUGAS = "nusastay-tugas-berubah";

export type Tugas = {
  id: string;
  kamarId: string;
  kamar: string;
  staf: string;
  tanggal: string; // YYYY-MM-DD
  jadwal: string; // "12.00"
  pemicu: "Check-out" | "Reservasi baru" | "Manual";
  status: "Belum" | "Proses" | "Selesai";
  terkirim?: boolean; // sudah dikirim pemilik ke halaman staf
  pesan?: string; // dari pemilik
  centang?: boolean[]; // diisi staf
  catatan?: string; // dari staf
};

export type Usulan = Tugas & {
  jatuhTempo: boolean; // sudah lewat jam check-out
  stafSedangBebas: boolean;
};

export const bacaTugas = () => baca<Tugas>(KUNCI_TUGAS, []);
export const tugasHariIni = () => bacaTugas().filter((t) => t.tanggal === hariIni());

/** Kamar yang check-out hari ini menurut kalender reservasi dan belum punya tugas */
export function usulanTugas(): Usulan[] {
  const semua = bacaTugas();
  const hari = hariIni();
  const kamar = baca(KUNCI_KAMAR, kamarAwal);
  const staf = daftarStaf.filter((s) => s.status === "Aktif" && s.peran === "Housekeeping");
  if (!staf.length) return [];
  const beban = (nama: string) => semua.filter((t) => t.tanggal === hari && t.staf === nama && t.status !== "Selesai").length;
  const [pilihan] = [...staf].sort((a, b) => beban(a.nama) - beban(b.nama));

  return bacaReservasi()
    .filter((r) => r.checkOut === hari && !semua.some((t) => t.id === `hk-${r.id}`))
    .map((r) => ({
      id: `hk-${r.id}`,
      kamarId: r.kamarId,
      kamar: kamar.find((k) => k.id === r.kamarId)?.nama ?? r.kamarId,
      staf: pilihan.nama,
      tanggal: hari,
      jadwal: `${JAM_CHECK_OUT}.00`,
      pemicu: "Check-out" as const,
      status: "Belum" as const,
      jatuhTempo: new Date().getHours() >= JAM_CHECK_OUT,
      stafSedangBebas: beban(pilihan.nama) === 0,
    }));
}

function tulis(daftar: Tugas[]) {
  try {
    localStorage.setItem(KUNCI_TUGAS, JSON.stringify(daftar));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(ACARA_TUGAS));
  return true;
}

export function tugaskan({ jatuhTempo: _, stafSedangBebas: __, ...tugas }: Usulan) {
  return tulis([...bacaTugas().filter((t) => t.id !== tugas.id), { ...tugas, terkirim: true }]);
}

export const ubahStatusTugas = (id: string, status: Tugas["status"]) =>
  tulis(bacaTugas().map((t) => (t.id === id ? { ...t, status } : t)));

export const CEKLIS = [
  "Ganti seprai dan sarung bantal",
  "Bersihkan kamar dan kamar mandi",
  "Isi ulang dan periksa perlengkapan tamu (handuk, air minum, camilan, sandal, amenities, dll)",
  "Periksa kondisi kamar sebelum serah terima (barang tertinggal, kerusakan fasilitas, dll)",
];

export function ubahTugas(id: string, isi: Partial<Tugas>) {
  const daftar = bacaTugas().map((t) => (t.id === id ? { ...t, ...isi } : t));
  if (!tulis(daftar)) return false;
  // Kamar yang sudah selesai dibersihkan kembali tersedia
  const selesai = isi.status === "Selesai" ? daftar.find((t) => t.id === id) : null;
  if (selesai) {
    const kamar = baca(KUNCI_KAMAR, kamarAwal).map((k) =>
      k.id === selesai.kamarId && k.status === "Dibersihkan" ? { ...k, status: "Tersedia" } : k,
    );
    try {
      localStorage.setItem(KUNCI_KAMAR, JSON.stringify(kamar));
    } catch {
      // status tugas sudah tersimpan
    }
  }
  return true;
}
