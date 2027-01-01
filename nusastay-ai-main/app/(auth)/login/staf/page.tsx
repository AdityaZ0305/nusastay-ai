"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { masukStaf } from "@/lib/services/auth";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function LoginStafPage() {
  const router = useRouter();
  const [bantuan, setBantuan] = useState(false);
  const { field, onSubmit, loading, gagal } = useForm(
    { idPenginapan: "", sandi: "" },
    (v) => ({ idPenginapan: cek.idPenginapan(v.idPenginapan), sandi: cek.sandi(v.sandi) }),
    async (v) => {
      await masukStaf(v.idPenginapan, v.sandi);
      router.push("/tugas");
    },
  );

  return (
    <>
      <FormHeader judul="Masuk Sebagai Staf" keterangan="Masukkan akun penginapan yang diberikan pemilik" />
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <Alert pesan={gagal} />
        <TextField label="ID Penginapan" autoCapitalize="none" autoComplete="off" {...field("idPenginapan")} />
        <TextField label="Kata Sandi Staf" type="password" autoComplete="new-password" {...field("sandi")} />
        <Button type="submit" loading={loading}>Masuk sebagai Staf</Button>
      </form>
      <button type="button" onClick={() => setBantuan(true)} className="mt-3 w-full text-[13px] font-semibold text-brand text-shadow-figma underline">
        Lupa kata sandi? Hubungi pemilik penginapan
      </button>
      {bantuan && (
        <div className="mt-3">
          <Alert jenis="sukses" pesan="Minta pemilik penginapan untuk membuat ulang kata sandi staf." />
        </div>
      )}
    </>
  );
}
