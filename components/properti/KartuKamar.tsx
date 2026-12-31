import type { Kamar } from "@/lib/data/properti";
import { IkonKasur } from "./icons";

export function KartuKamar({ kamar, onEdit }: { kamar: Kamar; onEdit: () => void }) {
  return (
    <article className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-figma">
      {kamar.foto[0] ? (
        // Pakai <img> biasa karena foto hasil upload berupa blob URL
        // eslint-disable-next-line @next/next/no-img-element
        <img src={kamar.foto[0]} alt={`Foto kamar ${kamar.nama}`} className="h-[110px] w-full object-cover" style={{ objectPosition: kamar.posisiFoto }} />
      ) : (
        <div className="grid h-[110px] place-items-center bg-brand-soft text-brand">
          <IkonKasur className="h-8 w-12" />
        </div>
      )}
      <div className="px-3.5 pt-2 pb-2.5">
        <h3 className="truncate text-[15px] leading-6 font-bold text-shadow-figma">{kamar.nama}</h3>
        <p className="text-xs leading-5">Rp {kamar.harga.toLocaleString("id-ID")} / malam</p>
        <button
          type="button"
          onClick={onEdit}
          className="mt-2 h-[23px] rounded-full bg-brand px-2.5 text-xs font-bold whitespace-nowrap text-white shadow-figma transition hover:bg-brand-dark"
        >
          Check &amp; Edit Detail Kamar
        </button>
      </div>
    </article>
  );
}
