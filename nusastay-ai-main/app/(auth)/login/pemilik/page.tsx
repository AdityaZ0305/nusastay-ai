"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { masukPemilik } from "@/lib/services/auth";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function LoginPemilikPage() {
  const router = useRouter();
  const { field, onSubmit, loading, gagal } = useForm(
    { email: "", sandi: "" },
    (v) => ({ email: cek.email(v.email), sandi: cek.sandi(v.sandi) }),
    async (v) => {
      await masukPemilik(v.email, v.sandi);
      router.push("/dashboard");
    },
  );

  return (
    <div className="lg:-mx-2">
      <FormHeader judul="Selamat datang kembali" keterangan="Masuk untuk mengelola penginapan Anda" />
      <form onSubmit={onSubmit} noValidate className="space-y-[18px]">
        <Alert pesan={gagal} />
        <TextField lunak label="Email" type="email" autoComplete="off" {...field("email")} />
        <TextField lunak label="Kata sandi" type="password" autoComplete="new-password" {...field("sandi")} />
        <div className="space-y-3">
          {/* Tautan ini tidak ada di Figma, ditambahkan agar halaman lupa sandi bisa dibuka */}
          <Link href="/lupa-password" className="-mt-2 block text-right text-xs font-semibold text-brand hover:underline">
            Lupa kata sandi?
          </Link>
          <Button type="submit" loading={loading}>Masuk sebagai Pemilik</Button>
          <Button type="button" variant="teal" onClick={() => router.push("/login/staf")}>Masuk sebagai Staf</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/tamu")}>Lihat halaman tamu</Button>
        </div>
      </form>
    </div>
  );
}
