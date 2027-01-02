import { GrafikOkupansi } from "@/components/dashboard/GrafikOkupansi";
import { HeaderDashboard } from "@/components/dashboard/HeaderDashboard";
import { IkonTrend } from "@/components/dashboard/icons";
import { Panel } from "@/components/dashboard/Panel";
import { PanelAktivitas, PanelApproval } from "@/components/dashboard/PanelRingkasan";
import { StatistikBulat } from "@/components/dashboard/StatistikBulat";
import { PanelHousekeeping } from "@/components/housekeeping/PanelHousekeeping";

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

        <PanelApproval />

        <PanelAktivitas />

        <PanelHousekeeping />
      </div>
    </div>
  );
}
