"use client";

import { IkonBroom } from "@/components/dashboard/icons";
import { Baris, Panel } from "@/components/dashboard/Panel";
import { useHousekeeping } from "./useHousekeeping";

export function PanelHousekeeping() {
  const { tugas } = useHousekeeping();

  return (
    <Panel judul="Housekeeping hari ini" Ikon={IkonBroom} className="xl:mb-2.5">
      {tugas.length === 0 && <p className="text-sm text-muted">Belum ada tugas hari ini.</p>}
      <ul>
        {tugas.map((t) => (
          <Baris
            key={t.id}
            href="/dashboard/housekeeping"
            judul={`Kamar ${t.kamar}`}
            keterangan={`Staf: ${t.staf.split(" ")[0]} - ${t.pemicu.toLowerCase()} ${t.jadwal}`}
            status={t.status}
          />
        ))}
      </ul>
    </Panel>
  );
}
