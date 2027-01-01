import type { Kamar } from "@/lib/data/properti";
import type { Reservasi } from "@/lib/data/reservasi";
import { selisihHari, tambahHari } from "@/lib/tanggal";

const WARNA = ["bg-[#dbeafe]", "bg-[#ccfbf1]", "bg-[#ddd1ff]", "bg-[#fef3c7]", "bg-[#fee2e2]"];

type Props = { awal: string; kamar: Kamar[]; reservasi: Reservasi[] };

export function GrafikKamar({ awal, kamar, reservasi }: Props) {
  const hari = Array.from({ length: 7 }, (_, i) => tambahHari(awal, i));

  return (
    <div className="overflow-x-auto pb-2">
      <div className="min-w-[620px]">
        <div className="flex">
          <div className="w-[110px] shrink-0" />
          <div className="grid h-10 flex-1 grid-cols-7 items-center text-center text-[13px] font-bold text-shadow-figma">
            {hari.map((h) => (
              <span key={h}>{Number(h.slice(8))}</span>
            ))}
          </div>
        </div>

        {kamar.map((k) => (
          <div key={k.id} className="flex h-[45px]">
            <div className="w-[110px] shrink-0 self-center truncate pr-2 pl-0.5 text-[13px] font-bold text-shadow-figma">{k.nama}</div>
            <div className="relative flex-1">
              {reservasi.map((r, i) => {
                if (r.kamarId !== k.id) return null;
                // Batang mencakup hari check-out, kecuali hari itu sudah dipakai tamu berikutnya
                const diganti = reservasi.some((x) => x.kamarId === k.id && x.checkIn === r.checkOut);
                const mulai = Math.max(0, selisihHari(awal, r.checkIn));
                const akhir = Math.min(6, selisihHari(awal, r.checkOut) - (diganti ? 1 : 0));
                if (akhir < mulai) return null;
                return (
                  <div
                    key={r.id}
                    title={`${r.nama} (${r.status})`}
                    className={`absolute top-0 flex h-11 items-center overflow-hidden border-b border-black/20 shadow-[0_1px_3px_rgb(0_0_0/0.15)] ${WARNA[i % WARNA.length]}`}
                    style={{ left: `${(mulai / 7) * 100}%`, width: `${((akhir - mulai + 1) / 7) * 100}%` }}
                  >
                    <span className="truncate pl-[clamp(8px,4vw,52px)] pr-1 text-[11px] font-bold text-shadow-figma">
                      {r.nama.split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
