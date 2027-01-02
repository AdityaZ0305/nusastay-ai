import Link from "next/link";
import { LogoHero } from "@/components/brand/icons";

const tombol =
  "flex h-10 w-full items-center justify-center rounded-[10px] border border-brand bg-white text-sm font-semibold text-brand shadow-figma transition hover:-translate-y-0.5 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-linear-to-b from-brand to-brand-dark px-6 pt-8 pb-24 text-center text-white">
      <LogoHero className="w-full max-w-[568px] drop-shadow-md" />
      <h1 className="mt-24 text-3xl font-bold drop-shadow-md sm:text-4xl">Selamat Datang di Nusa Stay !</h1>
      <p className="mt-2 text-base drop-shadow-md sm:text-xl">
        Satu tempat untuk mengelola penginapan, staf, dan tamu Anda.
      </p>
      <nav className="mt-6 flex w-full max-w-[462px] flex-col gap-[23px]">
        <Link href="/register/pemilik" className={tombol}>Buat Akun Pemilik</Link>
        <Link href="/register/penginapan" className={tombol}>Buat Akun Penginapan Anda</Link>
        <Link href="/tamu/masuk" className={tombol}>Masuk sebagai Tamu</Link>
      </nav>
      {/* Tambahan di luar Figma: pintu masuk untuk akun yang sudah ada */}
      <p className="mt-6 text-sm">
        Sudah punya akun?{" "}
        <Link href="/login/pemilik" className="font-semibold underline">Masuk Pemilik</Link>
        {" · "}
        <Link href="/login/staf" className="font-semibold underline">Masuk Staf</Link>
      </p>
    </main>
  );
}
