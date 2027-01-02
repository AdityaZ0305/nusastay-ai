"use client";

import { IkonClock, IkonShield } from "./icons";
import { Baris, Panel } from "./Panel";
import { useRingkasan } from "./useRingkasan";

export function PanelApproval() {
  const data = useRingkasan();
  return (
    <Panel judul="Approval menunggu" Ikon={IkonShield} className="xl:mb-14">
      {data?.approval.length === 0 && <p className="text-sm text-muted">Belum ada yang menunggu persetujuan.</p>}
      <ul>
        {data?.approval.map((a) => (
          <Baris key={a.id} href={`/dashboard/approval?kamar=${a.id}`} judul={a.judul} keterangan={a.keterangan} status="Menunggu" />
        ))}
      </ul>
    </Panel>
  );
}

export function PanelAktivitas() {
  const data = useRingkasan();
  return (
    <Panel judul="Aktivitas agen terbaru" Ikon={IkonClock}>
      {data?.aktivitas.length === 0 && <p className="text-sm text-muted">Belum ada aktivitas.</p>}
      <ul>
        {data?.aktivitas.map((a) => (
          <Baris
            key={a.id}
            href="/dashboard/aktivitas"
            judul={a.workflow}
            keterangan={a.langkah.join(" → ")}
            status={a.status === "Menunggu approval" ? "Menunggu" : a.status}
          />
        ))}
      </ul>
    </Panel>
  );
}
