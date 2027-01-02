"use client";

import { usePathname } from "next/navigation";

/** Halaman reservasi dipakai pemilik dan staf; tautannya mengikuti tempat halaman dibuka */
export function useDasarReservasi() {
  return usePathname().startsWith("/tugas") ? "/tugas/reservasi" : "/dashboard/reservasi";
}
