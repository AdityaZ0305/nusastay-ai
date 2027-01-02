"use client";

import Link from "next/link";
import type { Ringkasan } from "@/lib/data/ringkasan";
import { IkonCalendar, IkonCheck, IkonShield, IkonTrend } from "./icons";
import { useRingkasan } from "./useRingkasan";

const susunKartu = (d: Ringkasan | null) => [
  {
    href: "/dashboard/reservasi", Ikon: IkonTrend, ikon: "border-[#16a34a] bg-[#dcfce7] text-[#16a34a]",
    label: "Okupansi hari ini", angka: `${d?.okupansi ?? 0}%`,
    catatan: <><span className="text-[#16a34a]">{(d?.selisih ?? 0) > 0 ? "+" : ""}{d?.selisih ?? 0}%</span> dari kemarin</>,
  },
  {
    href: "/dashboard/reservasi", Ikon: IkonCalendar, ikon: "border-[#2563eb] bg-[#dbeafe] text-[#2563eb]",
    label: "Reservasi masuk", angka: d?.reservasi ?? 0,
    catatan: <><span className="text-[#2563eb]">{d?.pending ?? 0}</span> menunggu konfirmasi</>,
  },
  {
    href: "/dashboard/housekeeping", Ikon: IkonCheck, ikon: "border-[#f59e0b] bg-[#fef3c7] text-[#d97706]",
    label: "Kamar kotor", angka: d?.kotor ?? 0,
    catatan: <span className="text-[#d97706]">Perlu dibersihkan</span>,
  },
  {
    href: "/dashboard/approval", Ikon: IkonShield, ikon: "border-[#dc2626] bg-[#fee2e2] text-[#dc2626]",
    label: "Approval menunggu", angka: d?.approval.length ?? 0,
    catatan: <span className="text-[#dc2626]">Butuh keputusan Anda</span>,
  },
];

export function StatistikBulat() {
  const kartu = susunKartu(useRingkasan());

  return (
    <ul className="mx-auto grid max-w-[922px] grid-cols-2 justify-items-center gap-4 md:grid-cols-4">
      {kartu.map(({ href, Ikon, ikon, label, angka, catatan }) => (
        <li key={label}>
          {/* Cincin luar transparan seperti di Figma */}
          <Link href={href} className="block rounded-full bg-[#c3f5ef]/20 p-1.5 shadow-figma transition hover:-translate-y-1 md:max-lg:scale-90">
            <span className="flex size-[156px] flex-col items-center justify-center rounded-full border border-slate-200 bg-white text-center text-ink sm:size-[172px]">
              <span className="flex items-center gap-2.5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-full border ${ikon}`}>
                  <Ikon className="size-5" />
                </span>
                <span className="max-w-20 text-[13px] leading-4 font-bold text-shadow-figma">{label}</span>
              </span>
              <span className="mt-2 text-[40px] leading-11 font-bold text-shadow-figma">{angka}</span>
              <span className="max-w-32 text-xs leading-[15px] font-bold text-shadow-figma">{catatan}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
