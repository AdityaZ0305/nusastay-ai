"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { simpanSandiBaru } from "@/lib/services/auth";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function PasswordBaruPage() {
  const router = useRouter();
  const [sukses, setSukses] = useState(false);
  const { field, onSubmit, loading, gagal } = useForm(
    { sandi: "", ulang: "" },
    (v) => ({ sandi: cek.sandi(v.sandi), ulang: cek.sama(v.sandi, v.ulang) }),
    async (v) => {
      await simpanSandiBaru(v.sandi);
      setSukses(true);
      setTimeout(() => router.push("/login/pemilik"), 1500);
    },
  );

  // Tidak boleh langsung dibuka tanpa verifikasi kode (backend juga harus mengecek)
  useEffect(() => {
    if (!sessionStorage.getItem("nusa:reset-ok")) router.replace("/lupa-password");
  }, [router]);

  return (
    <>
      <FormHeader judul="Buat Kata Sandi Baru" keterangan="Gunakan kata sandi yang berbeda dari sebelumnya" />
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <Alert pesan={gagal} />
        {sukses && <Alert jenis="sukses" pesan="Kata sandi tersimpan. Mengalihkan ke halaman masuk..." />}
        <TextField label="Kata sandi baru" type="password" autoComplete="new-password" {...field("sandi")} />
        <TextField label="Konfirmasi kata sandi" type="password" autoComplete="new-password" {...field("ulang")} />
        <Button type="submit" loading={loading}>Simpan kata sandi</Button>
      </form>
      <Link href="/login/pemilik" className="mt-3 block text-center text-[13px] font-semibold text-brand text-shadow-figma underline">
        Kembali ke halaman masuk
      </Link>
    </>
  );
}
