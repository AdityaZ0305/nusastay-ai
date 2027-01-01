import { daftarStaf } from "@/lib/data/properti";
import { IkonStaf } from "./icons";

export function TabelStaf() {
  return (
    <section className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-figma">
      <h2 className="flex h-12 items-center gap-2.5 px-5 text-base font-semibold text-shadow-figma">
        <IkonStaf className="size-5 text-brand-line" /> Daftar &amp; Status Staf
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] table-fixed text-left text-sm">
          <thead className="bg-[#f8fafc] text-[13px] text-shadow-figma">
            <tr className="h-[35px]">
              <th className="w-[34%] px-11 font-bold">Nama</th>
              <th className="w-[33%] px-12 font-bold">Peran</th>
              <th className="w-[33%] px-5 font-bold">Status</th>
            </tr>
          </thead>
          <tbody>
            {daftarStaf.map((s) => (
              <tr key={s.nama} className="h-[52px]">
                <td className="px-5 font-semibold">{s.nama}</td>
                <td className="px-4">{s.peran}</td>
                <td className={`px-6 font-bold ${s.status === "Aktif" ? "text-green-800" : "text-violet-700"}`}>{s.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
