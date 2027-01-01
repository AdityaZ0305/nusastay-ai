import type { Kamar } from "@/lib/data/properti";
import type { Reservasi } from "@/lib/data/reservasi";
import { formatTanggal, selisihHari, tambahHari } from "@/lib/tanggal";

const WARNA = ["bg-[#dbeafe]", "bg-[#ccfbf1]", "bg-[#ddd1ff]", "bg-[#fef3c7]", "bg-[#fee2e2]"];

type Props = { awal: string; kamar: Kamar[]; reservasi: Reservasi[]; onPilih: (r: Reservasi) => void };

export function GrafikKamar({ awal, kamar, reservasi, onPilih }: Props) {
  // Minimal 1 minggu. Kalau ada booking lebih jauh, kalender memanjang ke kanan per minggu
  const terjauh = reservasi.reduce((maks, r) => Math.max(maks, selisihHari(awal, r.checkOut) + 1), 7);
  const jumlahHari = Math.min(Math.ceil(terjauh / 7), 53) * 7;
  const hari = Array.from({ length: jumlahHari }, (_, i) => tambahHari(awal, i));

  return (
    <div className="flex">
      {/* Nama kamar tetap di tempat saat kalender digeser */}
      <div className="w-[110px] shrink-0">
        <div className="h-10" />
        {kamar.map((k) => (
          <div key={k.id} className="flex h-[45px] items-center pr-2 pl-0.5 text-[13px] font-bold text-shadow-figma">
            <span className="truncate">{k.nama}</span>
          </div>
        ))}
      </div>

      <div key={awal} tabIndex={0} aria-label="Kalender okupansi, geser ke kanan" className="min-w-0 flex-1 overflow-x-auto pb-2">
        {/* 7 hari selalu memenuhi lebar layar, minimal 73px per hari */}
        <div style={{ width: `${(jumlahHari / 7) * 100}%`, minWidth: jumlahHari * 73 }}>
          <div className="flex h-10 items-center text-center text-[13px] font-bold text-shadow-figma">
            {hari.map((h) => (
              <span key={h} className="flex-1 whitespace-nowrap">
                {/* Nama bulan ditulis di tanggal 1 */}
                {h.endsWith("-01") ? formatTanggal(h, "short", false) : Number(h.slice(8))}
              </span>
            ))}
          </div>

          {kamar.map((k) => (
            <div key={k.id} className="relative h-[45px]">
              {reservasi.map((r, i) => {
                if (r.kamarId !== k.id) return null;
                // Batang mencakup hari check-out, kecuali hari itu sudah dipakai tamu berikutnya
                const diganti = reservasi.some((x) => x.kamarId === k.id && x.checkIn === r.checkOut);
                const mulai = Math.max(0, selisihHari(awal, r.checkIn));
                const akhir = Math.min(jumlahHari - 1, selisihHari(awal, r.checkOut) - (diganti ? 1 : 0));
                if (akhir < mulai) return null;
                return (
                  <button
                    type="button"
                    onClick={() => onPilih(r)}
                    aria-label={`Lihat detail reservasi ${r.nama}`}
                    key={r.id}
                    title={`${r.nama} (${r.status})`}
                    className={`absolute top-0 flex h-11 cursor-pointer items-center overflow-clip border-b border-black/20 text-left shadow-[0_1px_3px_rgb(0_0_0/0.15)] hover:brightness-95 focus-visible:ring-2 focus-visible:ring-brand ${WARNA[i % WARNA.length]}`}
                    style={{ left: `${(mulai / jumlahHari) * 100}%`, width: `${((akhir - mulai + 1) / jumlahHari) * 100}%` }}
                  >
                    <span className="sticky left-0 max-w-full truncate pl-[clamp(8px,4vw,52px)] pr-1 text-[11px] font-bold text-shadow-figma">
                      {r.nama.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
