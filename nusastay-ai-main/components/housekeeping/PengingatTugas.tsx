"use client";

import { useState } from "react";
import { JendelaTugas } from "./JendelaTugas";
import { useHousekeeping } from "./useHousekeeping";

const KUNCI_DITUNDA = "nusastay-tugas-ditunda";

/** Muncul sendiri di dashboard saat jam check-out tiba dan ada staf aktif yang belum bertugas */
export function PengingatTugas() {
  const { usulan } = useHousekeeping();
  const [, segarkan] = useState(0);

  const ditunda: string[] = usulan.length ? JSON.parse(sessionStorage.getItem(KUNCI_DITUNDA) ?? "[]") : [];
  const berikut = usulan.find((u) => u.jatuhTempo && u.stafSedangBebas && !ditunda.includes(u.id));
  if (!berikut) return null;

  function tutup(disimpan: boolean) {
    if (disimpan) return; // lanjut ke kamar berikutnya kalau masih ada staf bebas
    // Batal: semua pengingat yang sedang menunggu ditunda, bisa dibuka lagi lewat tombol Tugaskan Staf
    sessionStorage.setItem(KUNCI_DITUNDA, JSON.stringify([...ditunda, ...usulan.filter((u) => u.jatuhTempo).map((u) => u.id)]));
    segarkan((n) => n + 1);
  }

  return <JendelaTugas key={berikut.id} usulan={berikut} onTutup={tutup} />;
}
