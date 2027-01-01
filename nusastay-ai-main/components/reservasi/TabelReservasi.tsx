import type { Kamar } from "@/lib/data/properti";
import type { Reservasi } from "@/lib/data/reservasi";
import { formatTanggal } from "@/lib/tanggal";

const LENCANA: Record<Reservasi["status"], string> = {
  Terkonfirmasi: "bg-[#dcfce7] text-green-600",
  "Check-in": "bg-[#dbeafe] text-blue-600",
  Pending: "bg-[#fef3c7] text-amber-600",
  "Check-out": "bg-slate-200 text-slate-600",
};

export function TabelReservasi({ kamar, reservasi }: { kamar: Kamar[]; reservasi: Reservasi[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[660px] table-fixed text-center text-sm">
        <thead className="bg-[#f8fafc]">
          <tr className="h-[37px] text-shadow-figma">
            {["Nama Tamu", "Tipe Kamar", "Tanggal Check-in", "Tanggal Check-out", "Status Reservasi"].map((j) => (
              <th key={j} className="font-bold">{j}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {reservasi.map((r) => (
            <tr key={r.id} className="h-[52px]">
              <td className="truncate px-2">{r.nama}</td>
              <td className="truncate px-2">{kamar.find((k) => k.id === r.kamarId)?.nama}</td>
              <td>{formatTanggal(r.checkIn)}</td>
              <td>{formatTanggal(r.checkOut, "short", false)}</td>
              <td>
                <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] leading-[15px] font-bold ${LENCANA[r.status]}`}>
                  {r.status}
                </span>
              </td>
            </tr>
          ))}
          {reservasi.length === 0 && (
            <tr className="h-[52px]">
              <td colSpan={5} className="text-muted">Belum ada reservasi di minggu ini.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
