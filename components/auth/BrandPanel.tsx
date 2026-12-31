import Image from "next/image";
import Link from "next/link";
import { IconCheck, IconShield, IconTrend, LogoSmall, Tagline } from "@/components/brand/icons";

const fitur = [
  { Icon: IconTrend, judul: "Harga dinamis otomatis", isi: "Rekomendasi dihitung dari okupansi, hari libur, dan harga kompetitor" },
  { Icon: IconShield, judul: "Selalu dengan persetujuan Anda", isi: "AI tidak mengubah harga atau mengirim akses tanpa approval" },
  { Icon: IconCheck, judul: "Housekeeping terjadwal", isi: "Tugas kebersihan dibuat otomatis dari reservasi baru" },
];

export function BrandPanel() {
  return (
    <aside className="relative hidden w-[41.667%] max-w-[600px] min-w-[460px] shrink-0 overflow-hidden text-white lg:block">
      <div className="absolute inset-0 opacity-80">
        <div className="absolute inset-0 bg-linear-to-b from-[#8a6a3f] to-[#5c4a30]" />
        <div className="absolute inset-0 bg-ink/15" />
        <Image src="/images/auth-bg.jpg" alt="" fill priority unoptimized sizes="600px" className="object-cover opacity-80" />
      </div>
      <div className="relative py-[57px] pr-[33px] pl-[50px]">
        <Link href="/" className="inline-block">
          <LogoSmall className="h-[46px]" />
        </Link>
        <h2 className="mt-7 max-w-[500px] text-[40px] leading-12 font-bold">
          Kelola penginapan mikro Anda lebih cerdas dengan asisten AI
        </h2>
        <Tagline className="mt-6 h-8" />
        <ul className="mt-[21px] space-y-5">
          {fitur.map(({ Icon, judul, isi }) => (
            <li key={judul} className="flex min-h-[60px] items-center gap-3.5 cursor-default rounded-[20px] border border-white/25 bg-brand/20 px-3 py-2 shadow-[inset_0_1px_1px_rgb(255_255_255/0.35),inset_0_-1px_1px_rgb(255_255_255/0.1)] backdrop-blur-md backdrop-saturate-150">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft">
                <Icon className="w-5" />
              </span>
              <span>
                <span className="block text-base font-semibold">{judul}</span>
                <span className="block text-[13px] leading-snug">{isi}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
