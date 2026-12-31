"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { kirimKode } from "@/lib/services/auth";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function LupaPasswordPage() {
  const router = useRouter();
  const { field, onSubmit, loading, gagal } = useForm(
    { email: "" },
    (v) => ({ email: cek.email(v.email) }),
    async (v) => {
      await kirimKode(v.email.trim());
      router.push("/verifikasi");
    },
  );

  return (
    <>
      <FormHeader judul="Lupa Kata Sandi?" keterangan="Masukkan email Anda, kami akan mengirim kode verifikasi" />
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <Alert pesan={gagal} />
        <TextField label="Email" type="email" autoComplete="off" {...field("email")} />
        <Button type="submit" loading={loading}>Kirim kode verifikasi</Button>
      </form>
      <Link href="/login/pemilik" className="mt-3 block text-center text-[13px] font-semibold text-brand text-shadow-figma underline">
        Kembali ke halaman masuk
      </Link>
    </>
  );
}
