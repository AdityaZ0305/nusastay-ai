"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { daftarPemilik } from "@/lib/services/auth";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function RegisterPemilikPage() {
  const router = useRouter();
  const { field, onSubmit, loading, gagal } = useForm(
    { nama: "", bisnis: "", email: "", sandi: "", ulang: "", whatsapp: "" },
    (v) => ({
      nama: cek.wajib(v.nama),
      bisnis: cek.wajib(v.bisnis),
      email: cek.email(v.email),
      sandi: cek.sandi(v.sandi),
      ulang: cek.sama(v.sandi, v.ulang),
      whatsapp: cek.whatsapp(v.whatsapp),
    }),
    async ({ ulang: _, ...data }) => {
      await daftarPemilik(data);
      router.push("/register/penginapan");
    },
  );

  return (
    <>
      <FormHeader judul="Daftar Akun Pemilik" keterangan="Buat akun untuk mulai mengelola penginapan Anda." />
      <form onSubmit={onSubmit} noValidate className="space-y-[15px]">
        <Alert pesan={gagal} />
        <TextField label="Nama Lengkap Pemilik" autoComplete="off" {...field("nama")} />
        <TextField label="Nama Bisnis Penginapan Anda" autoComplete="off" {...field("bisnis")} />
        <TextField label="Email" type="email" autoComplete="off" {...field("email")} />
        <TextField label="Kata Sandi" type="password" autoComplete="new-password" {...field("sandi")} />
        <TextField label="Konfirmasi Kata Sandi" type="password" autoComplete="new-password" {...field("ulang")} />
        <TextField label="Nomor WhatsApp" type="tel" autoComplete="off" {...field("whatsapp")} />
        <Button type="submit" loading={loading} className="mt-1.5!">Lanjutkan</Button>
      </form>
      <Link href="/login/pemilik" className="mt-7 block text-center text-[13px] font-semibold text-brand text-shadow-figma hover:underline">
        Sudah punya akun? Masuk ke akun Anda →
      </Link>
    </>
  );
}
