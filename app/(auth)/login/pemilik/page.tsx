"use client";

// Halaman ini belum ada di Figma; dibuat mengikuti gaya "Login Staf".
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
    <>
      <FormHeader judul="Masuk Sebagai Pemilik" keterangan="Masuk dengan email yang Anda daftarkan" />
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <Alert pesan={gagal} />
        <TextField label="Email" type="email" autoComplete="off" {...field("email")} />
        <TextField label="Kata Sandi" type="password" autoComplete="new-password" {...field("sandi")} />
        <Button type="submit" loading={loading}>Masuk</Button>
      </form>
      <div className="mt-3 flex justify-between text-[13px] font-semibold text-brand text-shadow-figma">
        <Link href="/lupa-password" className="underline">Lupa kata sandi?</Link>
        <Link href="/register/pemilik" className="underline">Buat akun pemilik</Link>
      </div>
    </>
  );
}
