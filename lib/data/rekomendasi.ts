// Menyusun rekomendasi harga dari kamar, reservasi, dan data pasar.
// Angkanya dihitung rumus di lib/pricing; nanti bisa diganti hasil AI Agent dari backend.

import { calculateDynamicPrice } from "@/lib/pricing/calculateDynamicPrice";
import { selisihHari, tambahHari } from "@/lib/tanggal";
import type { HargaKompetitor, Libur } from "./pasar";
import type { Kamar } from "./properti";
import type { Reservasi } from "./reservasi";

export const KUNCI_APPROVAL_HARGA = "nusastay-approval-harga";

export const KUNCI_KEPUTUSAN = "nusastay-keputusan-harga";

// Asumsi batas harga, karena data kamar belum punya batas bawah dan atas
const BATAS_BAWAH = 0.75;
const BATAS_ATAS = 1.5;

export type Kelengkapan = "Lengkap" | "Sebagian" | "Tidak lengkap";

export function susunRekomendasi(
  kamar: Kamar[],
  reservasi: Reservasi[],
  libur: Libur[],
  kompetitor: HargaKompetitor[],
  hariIni: string,
) {
  const akhirPekanDepan = tambahHari(hariIni, 7);
  const akhirBulanDepan = tambahHari(hariIni, 30);
  const dalamRentang = (t: string) => t >= hariIni && t <= akhirBulanDepan;
  const liburDekat = libur.filter((l) => dalamRentang(l.tanggal)).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const hargaDekat = kompetitor.filter((k) => dalamRentang(k.tanggal)).map((k) => k.harga);

  const rataRata = hargaDekat.length ? Math.round(hargaDekat.reduce((a, b) => a + b, 0) / hargaDekat.length) : null;
  const urut = [...hargaDekat].sort((a, b) => a - b);
  const tengah = Math.floor(urut.length / 2);
  const median = !urut.length ? undefined : urut.length % 2 ? urut[tengah] : (urut[tengah - 1] + urut[tengah]) / 2;

  // Kalender libur dianggap tersedia kalau ada jadwal yang belum lewat
  const adaLibur = libur.some((l) => l.tanggal >= hariIni);
  const kelengkapan: Kelengkapan = adaLibur && rataRata ? "Lengkap" : adaLibur || rataRata ? "Sebagian" : "Tidak lengkap";

  // Tanggal acuan: libur/event terdekat, kalau tidak ada berarti hari ini
  const acuan = liburDekat[0]?.tanggal ?? hariIni;
  const hariAcuan = new Date(`${acuan}T00:00:00Z`).getUTCDay();

  /** Persentase malam terisi dalam 7 hari ke depan */
  const okupansi = (kamarId: string) => {
    let terisi = 0;
    for (let t = hariIni; t < akhirPekanDepan; t = tambahHari(t, 1))
      if (reservasi.some((r) => r.kamarId === kamarId && r.checkIn <= t && t < r.checkOut)) terisi++;
    return Math.round((terisi / 7) * 100);
  };

  const baris = kamar.map((k) => {
    const hasil =
      kelengkapan === "Tidak lengkap"
        ? null
        : calculateDynamicPrice({
            basePrice: k.harga,
            currentPrice: k.harga,
            floorPrice: k.harga * BATAS_BAWAH,
            ceilingPrice: k.harga * BATAS_ATAS,
            occupancyRate: okupansi(k.id),
            daysUntilStay: selisihHari(hariIni, acuan),
            isWeekend: hariAcuan === 5 || hariAcuan === 6,
            isHoliday: liburDekat.some((l) => l.jenis === "Libur nasional"),
            eventImpact: liburDekat.some((l) => l.jenis === "Event lokal") ? "MEDIUM" : "NONE",
            competitorMedian: median,
          });
    const rekomendasi = hasil?.shouldRecommend ? hasil.recommendedPrice : k.harga;
    return {
      id: k.id,
      nama: k.nama,
      harga: k.harga,
      rekomendasi,
      perubahan: k.harga ? Math.round(((rekomendasi - k.harga) / k.harga) * 100) : 0,
      kelengkapan,
    };
  });

  const rataOkupansi = kamar.length ? Math.round(kamar.reduce((a, k) => a + okupansi(k.id), 0) / kamar.length) : 0;
  return { baris, okupansi: rataOkupansi, libur: liburDekat, rataRata };
}
