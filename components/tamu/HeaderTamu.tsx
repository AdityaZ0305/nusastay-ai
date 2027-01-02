"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoSidebar } from "@/components/dashboard/icons";
import { keluarTamu } from "@/lib/services/tamu";

export const TOMBOL_TAMU =
  "flex h-[43px] items-center rounded-[10px] border border-brand-line bg-white px-5 text-sm font-semibold text-brand-dark shadow-figma transition hover:bg-brand-soft";

export function HeaderTamu({ lengkap }: { lengkap?: boolean }) {
  const router = useRouter();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-4 sm:px-9">
      <Link href="/tamu"><LogoSidebar className="h-11" /></Link>
      <nav className="flex flex-wrap gap-3">
        {lengkap && <Link href="/tamu" className={TOMBOL_TAMU}>Cari penginapan</Link>}
        {lengkap && <Link href="/tamu/reservasi" className={TOMBOL_TAMU}>Reservasi saya</Link>}
        <Link href="/tamu/nusabuddy" className={TOMBOL_TAMU}>Tanya NusaBuddy</Link>
        <button
          type="button"
          onClick={() => {
            keluarTamu();
            router.push("/");
          }}
          className={TOMBOL_TAMU}
        >
          Keluar
        </button>
      </nav>
    </header>
  );
}
