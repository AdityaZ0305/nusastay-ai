"use client";

import { useRingkasan } from "./useRingkasan";

export function GrafikOkupansi() {
  const data = useRingkasan();

  return (
    <ul className="grid grid-cols-7 items-end px-2">
      {data?.grafik.map(({ tanggal, hari, nilai }) => (
        <li key={tanggal} className="group flex flex-col items-center justify-end" title={`${tanggal}: ${nilai}%`}>
          <span className="mb-1 text-[13px] font-bold text-shadow-figma">{nilai}</span>
          <span className="flex w-full justify-center border-b border-ink">
            {/* 85% = 130px, sama dengan skala di Figma */}
            <span className="w-[34px] max-w-[70%] bg-brand-dark transition group-hover:bg-brand" style={{ height: nilai * 1.53 }} />
          </span>
          <span className="mt-1.5 text-[13px] font-bold text-shadow-figma">{hari}</span>
        </li>
      ))}
    </ul>
  );
}
