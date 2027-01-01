"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { pemilik } from "@/lib/data/dashboard";
import {
  IkonActivity, IkonBars, IkonBed, IkonCalendar, IkonCheck, IkonHome, IkonLogout, IkonShield, IkonTrend, LogoSidebar,
} from "./icons";

const menu = [
  { href: "/dashboard", label: "Dashboard", Ikon: IkonHome },
  { href: "/dashboard/properti", label: "Properti & Kamar", Ikon: IkonBed },
  { href: "/dashboard/reservasi", label: "Reservasi", Ikon: IkonCalendar },
  { href: "/dashboard/data-pasar", label: "Data Pasar", Ikon: IkonBars },
  { href: "/dashboard/rekomendasi-harga", label: "Rekomendasi Harga", Ikon: IkonTrend },
  { href: "/dashboard/housekeeping", label: "Housekeeping", Ikon: IkonCheck },
  { href: "/dashboard/approval", label: "Approval Center", Ikon: IkonShield },
  { href: "/dashboard/aktivitas", label: "Activity Log", Ikon: IkonActivity },
];

export function Sidebar() {
  const path = usePathname();
  const [buka, setBuka] = useState(false);

  return (
    <aside className="shrink-0 bg-white shadow-[0_2px_12px_rgb(15_23_42/0.07)] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[264px] lg:flex-col lg:overflow-y-auto">
      <div className="flex items-center justify-between px-[30px] pt-4 pb-3">
        <Link href="/dashboard"><LogoSidebar className="h-11" /></Link>
        <button type="button" onClick={() => setBuka((v) => !v)} aria-expanded={buka} className="text-sm font-semibold text-brand lg:hidden">
          {buka ? "Tutup" : "Menu"}
        </button>
      </div>

      <div className={`${buka ? "flex" : "hidden"} flex-col lg:flex lg:flex-1`}>
        <nav className="space-y-1 px-4">
          {menu.map(({ href, label, Ikon }) => {
            // Sub-halaman (mis. /dashboard/reservasi/baru) tetap menyorot menu induknya
            const aktif = path === href || (href !== "/dashboard" && path.startsWith(`${href}/`));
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
          <div className="flex items-center gap-2.5 rounded-[14px] bg-[#f8fafc] px-3 py-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-brand text-[13px] font-bold text-white">
              {pemilik.nama.split(" ").map((k) => k[0]).join("")}
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold">{pemilik.nama}</span>
              <span className="block text-xs text-muted">{pemilik.peran}</span>
            </span>
          </div>
          <Link href="/login/pemilik" className="flex h-9 items-center gap-3 px-3.5 text-sm font-medium text-muted hover:text-brand">
            <IkonLogout className="size-5" /> Keluar
          </Link>
        </div>
      </div>
    </aside>
  );
}
