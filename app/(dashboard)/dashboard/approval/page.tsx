"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { catat } from "@/lib/data/aktivitas";
import { bacaKompetitor, bacaLibur } from "@/lib/data/pasar";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { KUNCI_KEPUTUSAN, susunRekomendasi } from "@/lib/data/rekomendasi";
import { bacaReservasi, type Reservasi } from "@/lib/data/reservasi";
import { baca } from "@/lib/penyimpanan";
import { formatTanggal, hariIni } from "@/lib/tanggal";

type Keputusan = { status: "menunggu" | "disetujui" | "ditolak"; batas: number; lama?: number; baru?: number; catatan?: string };
type Data = ReturnType<typeof susunRekomendasi> & { id: string; tamu?: Reservasi; statusKamar: string };

const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const MASA_BERLAKU = 3 * 60 * 60 * 1000; // asumsi: usulan berlaku 3 jam

function bacaKeputusan(): Record<string, Keputusan> {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_KEPUTUSAN) ?? "{}");
  } catch {
    return {};
  }
}

export default function ApprovalPage() {
  const [data, setData] = useState<Data | null>(null);
  const [kep, setKep] = useState<Keputusan | null>(null);
  const [ubah, setUbah] = useState<string | null>(null);
  const [sekarang, setSekarang] = useState(0);
  const [catatan, setCatatan] = useState("");
  const [gagal, setGagal] = useState(false);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    const kamar = baca(KUNCI_KAMAR, kamarAwal);
    const reservasi = bacaReservasi();
    const hasil = susunRekomendasi(kamar, reservasi, bacaLibur(), bacaKompetitor(), hariIni());
    const diminta = new URLSearchParams(window.location.search).get("kamar");
    const putusan = bacaKeputusan();
    const b =
      hasil.baris.find((x) => x.id === diminta) ??
      hasil.baris.find((x) => x.rekomendasi !== x.harga && (putusan[x.id]?.status ?? "menunggu") === "menunggu") ??
      hasil.baris[0];
    if (!b) return;
    const tamu = reservasi
      .filter((r) => r.kamarId === b.id && r.checkOut > hariIni() && r.status !== "Check-out")
      .sort((x, y) => x.checkIn.localeCompare(y.checkIn))[0];
    setData({ ...hasil, id: b.id, tamu, statusKamar: kamar.find((k) => k.id === b.id)?.status ?? "-" });
    setKep(bacaKeputusan()[b.id] ?? { status: "menunggu", batas: Date.now() + MASA_BERLAKU });
    setSekarang(Date.now());
    const jam = setInterval(() => setSekarang(Date.now()), 1000);
    return () => clearInterval(jam);
  }, []);

  function simpan(baru: Keputusan) {
    if (!data) return false;
    try {
      localStorage.setItem(KUNCI_KEPUTUSAN, JSON.stringify({ ...bacaKeputusan(), [data.id]: baru }));
    } catch {
      setGalat("Penyimpanan browser penuh atau diblokir.");
      return false;
    }
    setKep(baru);
    return true;
  }

  // Simpan batas waktu sejak pertama dibuka supaya tidak mulai ulang saat halaman dimuat lagi
  useEffect(() => {
    if (data && kep?.status === "menunggu" && !bacaKeputusan()[data.id]) simpan(kep);
  });

  const b = data?.baris.find((x) => x.id === data.id);
  if (!data || !b || !kep) return <p className="p-4 text-sm text-muted">Memuat…</p>;

  const lama = kep.lama ?? b.harga;
  const baru = kep.baru ?? b.rekomendasi;
  const persen = lama ? Math.round(((baru - lama) / lama) * 100) : 0;
  const sisa = Math.max(0, Math.floor((kep.batas - sekarang) / 1000));
  const jamSisa = [sisa / 3600, (sisa % 3600) / 60, sisa % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
  const menunggu = kep.status === "menunggu";
  const adaUsulan = baru !== lama;

  const faktor = [
    `Okupansi proyeksi seluruh kamar ${data.okupansi}% (7 hari ke depan)`,
    ...data.libur.slice(0, 3).map((l) => `${l.jenis}: ${l.nama} (${formatTanggal(l.tanggal, "short")})`),
    data.rataRata ? `Rata-rata harga kompetitor: ${rupiah(data.rataRata)}` : "Harga kompetitor belum ada",
  ];

  /** Validasi ulang: data terbaru harus sama dengan yang sedang ditampilkan */
  function masihSama() {
    const kamar = baca(KUNCI_KAMAR, kamarAwal);
    const kini = susunRekomendasi(kamar, bacaReservasi(), bacaLibur(), bacaKompetitor(), hariIni()).baris.find((x) => x.id === data!.id);
    return (
      !!kini &&
      kini.harga === b!.harga &&
      kini.rekomendasi === b!.rekomendasi &&
      kamar.find((k) => k.id === data!.id)?.status === data!.statusKamar
    );
  }

  function catatKeputusan(status: "Berhasil" | "Ditolak" | "Gagal", hasil: string) {
    catat({ ref: `harga-${data!.id}`, workflow: "Analisis harga", status, langkah: ["Baca", "Hitung", "Draf", hasil] });
  }

  function setujui(harga: number, note?: string) {
    setGalat("");
    if (!masihSama()) {
      setUbah(null);
      setGagal(true);
      catatKeputusan("Gagal", "Validasi ulang gagal");
      return;
    }
    const kamar = baca(KUNCI_KAMAR, kamarAwal).map((k) => (k.id === data!.id ? { ...k, harga } : k));
    try {
      localStorage.setItem(KUNCI_KAMAR, JSON.stringify(kamar));
    } catch {
      setGalat("Harga gagal disimpan.");
      return;
    }
    if (simpan({ ...kep!, status: "disetujui", lama, baru: harga, catatan: note })) {
      setUbah(null);
      catatKeputusan("Berhasil", "Disetujui & diterapkan");
    }
  }

  function simpanUbah() {
    const harga = Number(ubah);
    // Batas yang sama dengan mesin harga: maksimal 20% per siklus
    if (!(harga >= lama * 0.8 && harga <= lama * 1.2)) {
      setGalat(`Harga harus antara ${rupiah(Math.ceil(lama * 0.8))} dan ${rupiah(Math.floor(lama * 1.2))} (maksimal 20% dari harga saat ini).`);
      return;
    }
    if (!sisa) {
      setGalat("Usulan sudah kedaluwarsa. Ajukan ulang dari Rekomendasi Harga.");
      return;
    }
    setujui(harga, catatan.trim() || undefined);
  }

  function muatUlang() {
    try {
      const semua = bacaKeputusan();
      delete semua[data!.id];
      localStorage.setItem(KUNCI_KEPUTUSAN, JSON.stringify(semua));
    } catch {}
    window.location.reload();
  }

  if (menunggu && ubah !== null) {
    const kotak = "mt-1 h-[43px] w-full rounded-[9px] border border-brand-line px-3.5 font-normal read-only:text-muted";
    return (
      <div className="text-ink lg:mr-[14px]">
        <header className="flex items-start justify-between gap-3 pt-2">
          <div>
            <h1 className="text-[30px] leading-10 font-bold text-shadow-figma">⚠ Ubah Harga Sebelum Disetujui</h1>
            <p className="text-sm text-shadow-figma">Perubahan Anda tetap divalidasi ulang oleh sistem</p>
          </div>
          <TombolNotifikasi />
        </header>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            simpanUbah();
          }}
          className="mt-6 rounded-2xl bg-white p-5"
        >
          <h2 className="font-bold text-shadow-figma">Ubah Rekomendasi Anda</h2>
          <div className="mt-2 grid gap-4 text-sm font-bold sm:grid-cols-2">
            <label>Kamar<input readOnly value={b.nama} className={kotak} /></label>
            <label>Harga rekomendasi AI<input readOnly value={rupiah(b.rekomendasi)} className={kotak} /></label>
            <label>
              Harga yang Anda setujui (Rp)
              <input inputMode="numeric" autoFocus value={ubah} onChange={(e) => setUbah(e.target.value.replace(/\D/g, ""))} className={kotak} />
            </label>
            <label>Catatan<input value={catatan} onChange={(e) => setCatatan(e.target.value)} className={kotak} /></label>
          </div>
          {galat && <p role="alert" className="mt-2 text-sm text-[#dc2626]">{galat}</p>}
          <div className="mt-4 flex gap-3 text-sm font-semibold">
            <button type="submit" className="h-[41px] rounded-lg bg-brand px-5 text-white shadow-figma hover:bg-brand-dark">Simpan &amp; Setujui</button>
            <button type="button" onClick={() => { setUbah(null); setGalat(""); }} className="h-[41px] rounded-lg border border-brand-line px-5 shadow-figma">Batal</button>
          </div>
        </form>
      </div>
    );
  }

  const tampilan = gagal
    ? {
        sub: "Validasi ulang gagal !",
        warna: "bg-[#fee2e2] text-[#dc2626]",
        banner: "⚠ Validasi ulang gagal: kondisi kamar atau harga telah berubah. Muat ulang data sebelum menyetujui.",
        label: "✕ Gagal",
      }
    : kep.status === "ditolak"
      ? {
          sub: "Keputusan Anda sudah tercatat !",
          warna: "bg-[#fee2e2] text-[#dc2626]",
          banner: "⚠ Anda menolak rekomendasi ini. Tidak ada perubahan harga atau akses tamu.",
          label: "✕ Ditolak",
        }
      : kep.status === "disetujui"
        ? {
            sub: "Keputusan Anda sudah tercatat !",
            warna: "bg-[#dcfce7] text-[#16a34a]",
            banner: `✓ Disetujui. Harga ${rupiah(baru)} diterapkan.${data.tamu ? " Kode akses belum dikirim karena backend belum tersambung." : ""}`,
            label: "✓ Disetujui",
          }
        : {
            sub: "Setiap aksi kritis AI Agent Nusa Stay membutuhkan persetujuan Anda",
            warna: "bg-[#dbeafe] text-[#2563eb]",
            banner: "✦ AI hanya merekomendasikan. Harga dan akses tamu baru berubah setelah Anda menekan tombol persetujuan.",
            label: "Menunggu Persetujuan Anda",
          };
  const utama = "inline-flex h-[41px] items-center rounded-lg bg-brand px-5 text-white shadow-figma hover:bg-brand-dark";

  const judul = "mt-5 text-sm font-bold text-shadow-figma";
  const pil = "rounded-full px-2.5 py-1 text-xs font-bold";

  return (
    <div className="text-ink lg:mr-[14px]">
      <header className="flex items-start justify-between gap-3 pt-2">
        <div>
          <h1 className="text-[30px] leading-10 font-bold text-shadow-figma">Approval Center</h1>
          <p className="text-sm text-shadow-figma">{tampilan.sub}</p>
        </div>
        <TombolNotifikasi />
      </header>

      <p role="status" className={`mt-6 px-4 py-3 text-sm font-semibold ${tampilan.warna}`}>{tampilan.banner}</p>

      <div className="px-1 py-6 sm:px-6">
        <p className="font-bold text-brand">✦ Rekomendasi AI Agent Nusa Stay</p>
        <h2 className="mt-2 text-2xl font-bold text-shadow-figma">
          Terapkan harga baru Kamar {b.nama}
          {data.tamu && " & kirim akses tamu"}
        </h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {["Baca", "Hitung", "Draf"].map((t) => (
            <span key={t} className={`${pil} bg-[#dcfce7] text-[#16a34a]`}>✓ {t}</span>
          ))}
          <span className={`${pil} ${menunggu && !gagal ? "bg-[#fef3c7] text-[#d97706]" : tampilan.warna}`}>{tampilan.label}</span>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <div className="px-4">
            <p className="text-xs font-bold">HARGA SAAT INI</p>
            <p className="text-[30px] font-bold">{rupiah(lama)}</p>
          </div>
          <span className="text-4xl" aria-hidden>→</span>
          <div className="min-w-[245px] rounded-2xl bg-brand-soft p-4 shadow-figma">
            <p className="text-xs font-bold">HARGA REKOMENDASI</p>
            <p className="text-[30px] font-bold">{rupiah(baru)}</p>
            <span className={`${pil} bg-[#bbf7d0] text-[#16a34a]`}>{persen > 0 ? "+" : ""}{persen}%</span>
          </div>
        </div>

        <h3 className={judul}>ALASAN</h3>
        <p className="text-sm">
          {b.kelengkapan === "Tidak lengkap"
            ? "Data pasar belum ada, jadi belum ada usulan perubahan harga."
            : `Dihitung dari okupansi, hari libur atau event, dan harga kompetitor yang tersedia.`}
        </p>
        <h3 className={judul}>FAKTOR PENENTU</h3>
        <ul className="mt-1 space-y-1.5 text-sm">
          {faktor.map((f, i) => (
            <li key={i}><span className="mr-2 text-[#16a34a]">✓</span>{f}</li>
          ))}
        </ul>

        <h3 className={judul}>STATUS DATA &amp; KAMAR</h3>
        <p className={`mt-1 inline-block px-2.5 py-1 text-xs font-bold ${b.kelengkapan === "Lengkap" ? "bg-[#dcfce7] text-[#16a34a]" : b.kelengkapan === "Sebagian" ? "bg-[#fef3c7] text-[#d97706]" : "bg-[#fee2e2] text-[#dc2626]"}`}>
          Data {b.kelengkapan} dan Kamar {b.nama}: {data.statusKamar}
        </p>
        {b.kelengkapan !== "Lengkap" && (
          <Link href="/dashboard/data-pasar" className="ml-3 text-xs font-bold text-brand underline">Lengkapi data pasar</Link>
        )}

        <h3 className={judul}>KODE AKSES TAMU</h3>
        <div className="mt-1 rounded-lg border border-dashed border-slate-300 p-4 text-sm">
          {data.tamu ? (
            <>
              <p className="font-bold">{data.tamu.nama} - Check-in {formatTanggal(data.tamu.checkIn)}</p>
              <p className="text-xs">Kode: •••••• (dikirim hanya setelah Anda menyetujui)</p>
            </>
          ) : (
            <p className="text-muted">Belum ada reservasi untuk kamar ini.</p>
          )}
        </div>

        {menunggu && !gagal && (
          <p className={`${pil} mt-4 inline-block bg-[#fef3c7] text-[#d97706]`}>
            {sisa ? `Kedaluwarsa dalam ${jamSisa}` : "Usulan kedaluwarsa. Ajukan ulang dari Rekomendasi Harga."}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          {gagal ? (
            <button type="button" onClick={muatUlang} className={utama}>Muat Ulang Data</button>
          ) : kep.status === "ditolak" ? (
            // Muat penuh supaya usulan berikutnya yang masih menunggu ikut terbaca
            <button type="button" onClick={() => window.location.assign("/dashboard/approval")} className={utama}>Kembali ke Approval Center</button>
          ) : kep.status === "disetujui" ? (
            <Link href="/dashboard/aktivitas" className={utama}>Lihat Activity Log</Link>
          ) : (
            <>
              <button type="button" disabled={!sisa || !adaUsulan} onClick={() => setujui(baru)} className={`${utama} disabled:opacity-50`}>
                {data.tamu ? "Terapkan Harga & Kirim Akses" : "Terapkan Harga"}
              </button>
              <button type="button" disabled={!sisa} onClick={() => { setGalat(""); setUbah(String(baru)); }} className="h-[41px] rounded-lg border border-brand-line bg-white px-5 shadow-figma disabled:opacity-50">Ubah</button>
              <button type="button" onClick={() => simpan({ ...kep, status: "ditolak", lama, baru }) && catatKeputusan("Ditolak", "Ditolak pemilik")} className="h-[41px] rounded-lg bg-[#dc2626] px-5 text-white shadow-figma">Tolak</button>
            </>
          )}
        </div>
        {galat && <p role="alert" className="mt-2 text-sm text-[#dc2626]">{galat}</p>}
      </div>
    </div>
  );
}
