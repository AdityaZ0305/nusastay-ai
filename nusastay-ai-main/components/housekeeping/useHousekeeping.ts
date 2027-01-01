"use client";

import { useEffect, useState } from "react";
import { ACARA_TUGAS, tugasHariIni, usulanTugas, type Tugas, type Usulan } from "@/lib/data/housekeeping";

/** Tugas hari ini dan yang belum ditugaskan; diperiksa ulang tiap 30 detik */
export function useHousekeeping() {
  const [data, setData] = useState<{ tugas: Tugas[]; usulan: Usulan[] }>({ tugas: [], usulan: [] });

  useEffect(() => {
    const muat = () => setData({ tugas: tugasHariIni(), usulan: usulanTugas() });
    muat();
    const jeda = setInterval(muat, 30_000);
    window.addEventListener(ACARA_TUGAS, muat);
    window.addEventListener("storage", muat);
    window.addEventListener("focus", muat);
    return () => {
      clearInterval(jeda);
      window.removeEventListener(ACARA_TUGAS, muat);
      window.removeEventListener("storage", muat);
      window.removeEventListener("focus", muat);
    };
  }, []);

  return data;
}
