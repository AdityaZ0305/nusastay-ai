import Link from "next/link";
import { BrandPanel } from "@/components/auth/BrandPanel";
import { LogoSmall } from "@/components/brand/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <BrandPanel />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        {/* Logo untuk layar kecil, saat panel kiri disembunyikan */}
        <Link href="/" className="mb-8 rounded-2xl bg-brand px-4 py-2 lg:hidden">
          <LogoSmall className="h-9" />
        </Link>
        <div className="w-full max-w-[462px]">{children}</div>
      </main>
    </div>
  );
}
