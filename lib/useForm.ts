"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { bersihkan, type Errors } from "./validation";

/** Pola form bersama: nilai, error per field, status loading, dan error dari server. */
export function useForm<T extends Record<string, string>>(
  awal: T,
  validasi: (v: T) => Errors,
  kirim: (v: T) => Promise<void>,
) {
  const [nilai, setNilai] = useState<T>(awal);
  const [errors, setErrors] = useState<Errors>({});
  const [gagal, setGagal] = useState("");
  const [loading, setLoading] = useState(false);

  const field = (nama: keyof T & string) => ({
    name: nama,
    value: nilai[nama],
    error: errors[nama],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setNilai((v) => ({ ...v, [nama]: e.target.value }));
      setErrors((x) => ({ ...x, [nama]: "" }));
    },
  });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const hasil = bersihkan(validasi(nilai));
    setErrors(hasil);
    setGagal("");
    if (Object.keys(hasil).length) return;
    setLoading(true);
    try {
      await kirim(nilai);
    } catch (err) {
      setGagal(err instanceof Error ? err.message : "Terjadi kesalahan, coba lagi");
      setLoading(false);
    }
  }

  return { field, onSubmit, loading, gagal, setNilai };
}
