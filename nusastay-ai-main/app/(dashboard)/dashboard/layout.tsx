import { Sidebar } from "@/components/dashboard/Sidebar";
import { PengingatTugas } from "@/components/housekeeping/PengingatTugas";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#f8fafc] lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 p-3 lg:py-[17px] lg:pr-[11px] lg:pl-8">{children}</main>
      <PengingatTugas />
    </div>
  );
}
