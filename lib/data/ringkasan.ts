// Semua angka Dashboard Owner dihitung dari data yang dimasukkan pengguna; tanpa data berarti nol.

import { baca } from "@/lib/penyimpanan";
import { formatTanggal, hariIni, tambahHari } from "@/lib/tanggal";
import { bacaAktivitas } from "./aktivitas";
import { bacaTugas, usulanTugas } from "./housekeeping";
import { KUNCI_KAMAR, kamarAwal } from "./properti";
import { KUNCI_APPROVAL_HARGA, KUNCI_KEPUTUSAN } from "./rekomendasi";
import { bacaReservasi } from "./reservasi";

type Usulan = { id: string; nama: string; harga: number; rekomendasi: number };

function keputusan(): Record<string, { status: string }> {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_KEPUTUSAN) ?? "{}");
  } catch {
    return {};
  }
}

export function susunRingkasan() {
  const hari = hariIni();
  const kamar = baca(KUNCI_KAMAR, kamarAwal);
  const reservasi = bacaReservasi();
  const putusan = keputusan();

  const okupansi = (t: string) =>
    kamar.length
      ? Math.round((kamar.filter((k) => reservasi.some((r) => r.kamarId === k.id && r.checkIn <= t && t < r.checkOut)).length / kamar.length) * 100)
      : 0;

  const approval = baca<Usulan>(KUNCI_APPROVAL_HARGA, [])
    .filter((u) => (putusan[u.id]?.status ?? "menunggu") === "menunggu")
    .map((u) => ({
      id: u.id,
      judul: `${u.rekomendasi > u.harga ? "Naikkan" : "Turunkan"} harga ${u.nama} jadi Rp ${u.rekomendasi.toLocaleString("id-ID")}`,
      keterangan: `Harga saat ini Rp ${u.harga.toLocaleString("id-ID")}`,
    }));

  const aktif = reservasi.filter((r) => r.checkOut >= hari && r.status !== "Check-out");
  const kotor = new Set([
    ...bacaTugas().filter((t) => t.status !== "Selesai").map((t) => t.kamarId),
    ...usulanTugas().filter((u) => u.jatuhTempo).map((u) => u.kamarId),
  ]);

  return {
    okupansi: okupansi(hari),
    selisih: okupansi(hari) - okupansi(tambahHari(hari, -1)),
    reservasi: aktif.length,
    pending: aktif.filter((r) => r.status === "Pending").length,
    kotor: kotor.size,
    approval,
    grafik: Array.from({ length: 7 }, (_, i) => {
      const t = tambahHari(hari, i - 6);
      const nama = new Date(`${t}T00:00:00Z`).toLocaleDateString("id-ID", { weekday: "short", timeZone: "UTC" });
      return { tanggal: formatTanggal(t), hari: nama, nilai: okupansi(t) };
    }),
    aktivitas: bacaAktivitas().slice(0, 3),
  };
}

export type Ringkasan = ReturnType<typeof susunRingkasan>;
