"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IkonCalendar, IkonCheck, IkonLogout, LogoSidebar } from "@/components/dashboard/icons";
import { useStaf } from "./useStaf";

const menu = [
  { href: "/tugas", label: "Daftar tugas", Ikon: IkonCheck },
  { href: "/tugas/reservasi", label: "Reservasi", Ikon: IkonCalendar },
];

export function SidebarStaf() {
  const path = usePathname();
  const [buka, setBuka] = useState(false);
  const { nama, ganti } = useStaf();

  return (
    <aside className="shrink-0 bg-white shadow-[0_2px_12px_rgb(15_23_42/0.07)] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[264px] lg:flex-col lg:overflow-y-auto">
      <div className="flex items-center justify-between px-[30px] pt-4 pb-3">
        <Link href="/tugas"><LogoSidebar className="h-11" /></Link>
        <button type="button" onClick={() => setBuka((v) => !v)} aria-expanded={buka} className="text-sm font-semibold text-brand lg:hidden">
          {buka ? "Tutup" : "Menu"}
        </button>
      </div>

      <div className={`${buka ? "flex" : "hidden"} flex-col lg:flex lg:flex-1`}>
        <nav className="space-y-1 px-4">
          {menu.map(({ href, label, Ikon }) => {
            const aktif = href === "/tugas" ? path === href : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setBuka(false)}
                aria-current={aktif ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm transition ${
                  aktif ? "bg-brand-soft font-semibold text-brand shadow-figma" : "font-medium text-muted hover:bg-slate-50 hover:text-brand"
                }`}
              >
                <Ikon className="size-5" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 space-y-3 px-4 pb-4 lg:mt-auto">
          <button type="button" onClick={ganti} title="Ganti staf (mode demo)" className="block w-full rounded-[10px] bg-[#f3f7f8] px-3 py-3 text-left leading-tight">
            <span className="block text-sm font-bold">{nama}</span>
            <span className="block text-xs text-muted">Staf Housekeeping</span>
          </button>
          <Link href="/login/staf" className="inline-flex h-[43px] items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-brand hover:bg-brand-soft">
            <IkonLogout className="size-4" /> Keluar
          </Link>
        </div>
      </div>
    </aside>
  );
}
