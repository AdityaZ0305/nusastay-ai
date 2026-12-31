import { GrafikOkupansi } from "@/components/dashboard/GrafikOkupansi";
import { HeaderDashboard } from "@/components/dashboard/HeaderDashboard";
import { IkonBroom, IkonClock, IkonShield, IkonTrend } from "@/components/dashboard/icons";
import { Baris, Panel } from "@/components/dashboard/Panel";
import { StatistikBulat } from "@/components/dashboard/StatistikBulat";
import { aktivitasAgen, approvalMenunggu, housekeepingHariIni } from "@/lib/data/dashboard";

export default function DashboardPage() {
  return (
    <div className="min-h-full rounded-[20px] bg-linear-135 from-brand to-brand-dark px-3 pt-[17px] pb-4 text-white shadow-[0_2px_12px_rgb(15_23_42/0.07)] sm:px-4">
      <div className="sm:px-4">
        <HeaderDashboard />
      </div>

      <div className="mt-5">
        <StatistikBulat />
      </div>

      <div className="mt-5 grid gap-2 xl:grid-cols-[592fr_506fr]">
        <Panel judul="Okupansi 7 hari terakhir (%)" Ikon={IkonTrend}>
          <GrafikOkupansi />
        </Panel>

        <Panel judul="Approval menunggu" Ikon={IkonShield} className="xl:mb-14">
          <ul>
            {approvalMenunggu.map((a) => (
              <Baris key={a.id} href="/dashboard/approval" judul={a.judul} keterangan={a.keterangan} status="Menunggu" />
            ))}
          </ul>
        </Panel>

        <Panel judul="Aktivitas agen terbaru" Ikon={IkonClock}>
          <ul>
            {aktivitasAgen.map((a) => (
              <Baris key={a.id} href="/dashboard/aktivitas" judul={a.judul} status={a.status} />
            ))}
          </ul>
        </Panel>

        <Panel judul="Housekeeping hari ini" Ikon={IkonBroom} className="xl:mb-2.5">
          <ul>
            {housekeepingHariIni.map((h) => (
              <Baris key={h.id} href="/dashboard/housekeeping" judul={h.kamar} keterangan={h.keterangan} status={h.status} />
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
