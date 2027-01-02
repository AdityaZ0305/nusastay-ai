"use client";

import { useEffect, useState } from "react";
import { daftarStaf } from "@/lib/data/properti";

// MODE DEMO: login staf belum mengenali nama, jadi staf yang dipakai bisa diganti dari sidebar
const KUNCI = "nusastay-staf-aktif";
const ACARA = "nusastay-staf-berubah";
export const STAF = daftarStaf.filter((s) => s.status === "Aktif" && s.peran === "Housekeeping").map((s) => s.nama);

export function useStaf() {
  const [nama, setNama] = useState(STAF[0] ?? "");
  useEffect(() => {
    const muat = () => {
      const isi = sessionStorage.getItem(KUNCI);
      if (isi && STAF.includes(isi)) setNama(isi);
    };
    muat();
    window.addEventListener(ACARA, muat);
    return () => window.removeEventListener(ACARA, muat);
  }, []);

  function ganti() {
    sessionStorage.setItem(KUNCI, STAF[(STAF.indexOf(nama) + 1) % STAF.length]);
    window.dispatchEvent(new Event(ACARA));
  }

  return { nama, ganti };
}
