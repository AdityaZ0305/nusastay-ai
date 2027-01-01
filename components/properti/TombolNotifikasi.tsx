"use client";

import Link from "next/link";
import { useState } from "react";
import { useHousekeeping } from "@/components/housekeeping/useHousekeeping";
import { approvalMenunggu } from "@/lib/data/dashboard";
import { IkonBell } from "@/components/dashboard/icons";

export function TombolNotifikasi() {
  const [buka, setBuka] = useState(false);
  const perlu = useHousekeeping().usulan.filter((u) => u.jatuhTempo);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-label={`Notifikasi, ${approvalMenunggu.length + perlu.length} menunggu`}
        aria-expanded={buka}
        className="grid size-10 place-items-center rounded-full border border-slate-200 bg-brand text-white shadow-figma hover:brightness-110"
      >
        <IkonBell className="size-[18px]" />
      </button>
      {buka && (
        <ul className="absolute top-full right-0 z-20 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 text-ink shadow-xl">
          {approvalMenunggu.map((a) => (
            <li key={a.id}>
              <Link href="/dashboard/approval" className="block rounded-lg px-3 py-2 text-[13px] hover:bg-brand-soft">
                <span className="block font-semibold">{a.judul}</span>
                <span className="block text-xs text-muted">{a.keterangan}</span>
              </Link>
            </li>
          ))}
          {perlu.map((u) => (
            <li key={u.id}>
              <Link href="/dashboard/housekeeping" className="block rounded-lg px-3 py-2 text-[13px] hover:bg-brand-soft">
                <span className="block font-semibold">Tugaskan staf untuk {u.kamar}</span>
                <span className="block text-xs text-muted">Check-out hari ini pukul {u.jadwal}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
