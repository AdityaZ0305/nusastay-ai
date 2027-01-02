"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { masukTamu } from "@/lib/services/tamu";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function MasukTamuPage() {
  const router = useRouter();
  const { field, onSubmit, loading, gagal } = useForm(
    { email: "", hp: "", sandi: "" },
    (v) => ({ email: cek.email(v.email), hp: cek.whatsapp(v.hp), sandi: cek.sandi(v.sandi) }),
    async (v) => {
      await masukTamu(v.email, v.hp, v.sandi);
      router.push("/tamu");
    },
  );

  return (
    <>
      <FormHeader judul="Masuk sebagai Tamu" keterangan="Masuk untuk booking dan cek reservasi Anda" />
      <form onSubmit={onSubmit} noValidate className="space-y-[15px]">
        <Alert pesan={gagal} />
        <TextField label="Email" type="email" autoComplete="off" {...field("email")} />
        <TextField label="Nomor HP" type="tel" autoComplete="off" {...field("hp")} />
        <TextField label="Kata Sandi" type="password" autoComplete="new-password" {...field("sandi")} />
        <Button type="submit" loading={loading} className="mt-1.5!">Masuk</Button>
      </form>
      <Link href="/tamu/daftar" className="mt-7 block text-center text-[13px] font-semibold text-brand hover:underline">
        Belum punya akun? Buat akun tamu →
      </Link>
    </>
  );
}
