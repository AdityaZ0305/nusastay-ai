import Link from "next/link";
import { IkonArrow } from "./icons";

/** Kartu putih berbingkai kaca seperti di Figma */
export function Panel({ judul, Ikon, children, className = "" }: {
  judul: string;
  Ikon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex min-w-0 flex-col rounded-2xl border border-white/40 bg-white/15 p-1.5 shadow-figma backdrop-blur-md ${className}`}>
      <div className="flex-1 rounded-[14px] bg-white px-5 py-4 text-ink">
        <h3 className="mb-3 flex items-center gap-2.5 text-lg font-bold text-shadow-figma">
          <Ikon className="size-5 text-brand-dark" /> {judul}
        </h3>
        {children}
      </div>
    </section>
  );
}

const warna = {
  Menunggu: "bg-[#fef3c7] text-[#d97706]",
  Belum: "bg-[#f2c0c0] text-[#dc2626]",
  Selesai: "bg-[#dcfce7] text-[#16a34a]",
  Berhasil: "bg-[#dcfce7] text-[#16a34a]",
  Ditolak: "bg-[#fee2e2] text-[#dc2626]",
  Gagal: "bg-[#fee2e2] text-[#dc2626]",
  Proses: "bg-[#dbeafe] text-[#2563eb]",
  Draf: "bg-[#dbeafe] text-[#2563eb]",
};

export function Baris({ href, judul, keterangan, status }: {
  href: string;
  judul: string;
  keterangan?: string;
  status: keyof typeof warna;
}) {
  return (
    <li>
      <Link href={href} className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-slate-50">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-shadow-figma">{judul}</span>
          {keterangan && <span className="block text-xs">{keterangan}</span>}
        </span>
        <span className={`px-2.5 py-1 text-xs font-semibold ${warna[status]}`}>{status}</span>
        <IkonArrow className="size-4 text-brand-dark transition group-hover:translate-x-1" />
      </Link>
    </li>
  );
}
