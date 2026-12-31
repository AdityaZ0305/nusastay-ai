"use client";

import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { TextField } from "@/components/ui/TextField";
import { daftarPenginapan } from "@/lib/services/auth";
import { useForm } from "@/lib/useForm";
import { cek } from "@/lib/validation";

export default function RegisterPenginapanPage() {
  const router = useRouter();
  const { field, onSubmit, loading, gagal } = useForm(
    { nama: "", alamat: "", idPenginapan: "", sandiStaf: "", ulang: "" },
    (v) => ({
      nama: cek.wajib(v.nama),
      alamat: cek.wajib(v.alamat),
      idPenginapan: cek.idPenginapan(v.idPenginapan),
      sandiStaf: cek.sandi(v.sandiStaf),
      ulang: cek.sama(v.sandiStaf, v.ulang),
    }),
    async ({ ulang: _, ...data }) => {
      await daftarPenginapan(data);
      router.push("/dashboard");
    },
  );

  return (
    <>
      <FormHeader judul="Buat Akun Penginapan" keterangan="Staf memakai ID dan kata sandi ini untuk masuk" />
      <form onSubmit={onSubmit} noValidate className="space-y-[15px]">
        <Alert pesan={gagal} />
        <TextField label="Nama Penginapan" autoComplete="off" {...field("nama")} />
        <TextField label="Alamat" autoComplete="off" {...field("alamat")} />
        <TextField label="ID Penginapan" autoCapitalize="none" autoComplete="off" {...field("idPenginapan")} />
        <TextField label="Kata Sandi Staf" type="password" autoComplete="new-password" {...field("sandiStaf")} />
        <TextField label="Konfirmasi Kata Sandi" type="password" autoComplete="new-password" {...field("ulang")} />
        <div className="space-y-1.5 pt-1">
          <Button type="submit" loading={loading}>Buat akun penginapan</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/register/pemilik")}>Kembali</Button>
        </div>
      </form>
    </>
  );
}
