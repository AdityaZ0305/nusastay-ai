import { SidebarStaf } from "@/components/staf/SidebarStaf";

export default function StafLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#f3f7f8] lg:flex">
      <SidebarStaf />
      <main className="min-w-0 flex-1 p-3 lg:py-7 lg:pr-7 lg:pl-7">{children}</main>
    </div>
  );
}
