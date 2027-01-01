"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { OtpInput, PANJANG_OTP } from "@/components/auth/OtpInput";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormHeader } from "@/components/ui/FormHeader";
import { kirimKode, verifikasiKode } from "@/lib/services/auth";

const JEDA = 45;

export default function VerifikasiPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [kode, setKode] = useState("");
  const [sisa, setSisa] = useState(JEDA);
  const [gagal, setGagal] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const tersimpan = sessionStorage.getItem("nusa:reset-email");
    if (tersimpan) setEmail(tersimpan);
    else router.replace("/lupa-password");
  }, [router]);

  useEffect(() => {
    if (sisa <= 0) return;
    const t = setTimeout(() => setSisa((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sisa]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (kode.length < PANJANG_OTP) return setGagal("Masukkan 6 digit kode");
    setLoading(true);
    setGagal("");
    try {
      await verifikasiKode(kode);
      router.push("/password-baru");
    } catch (err) {
      setGagal(err instanceof Error ? err.message : "Verifikasi gagal");
      setLoading(false);
    }
  }

  async function kirimUlang() {
    setSisa(JEDA);
    setKode("");
    setGagal("");
    await kirimKode(email);
  }

  const waktu = `00:${String(sisa).padStart(2, "0")}`;

  return (
    <>
      <FormHeader judul="Verifikasi Email Anda" keterangan={`Masukkan 6 digit kode yang dikirim ke ${email || "email Anda"}`} />
      <form onSubmit={onSubmit} className="space-y-[30px]">
        <Alert pesan={gagal} />
        <OtpInput value={kode} onChange={(v) => { setKode(v); setGagal(""); }} />
        <Button type="submit" loading={loading}>Verifikasi</Button>
      </form>
      <button
        type="button"
        onClick={kirimUlang}
        disabled={sisa > 0}
        className="mt-3 w-full text-[13px] font-semibold text-brand text-shadow-figma underline disabled:opacity-70"
      >
        Kirim ulang kode{sisa > 0 ? ` (${waktu})` : ""}
      </button>
    </>
  );
}
