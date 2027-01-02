import type { Tugas } from "@/lib/data/housekeeping";

export const WARNA_STAF: Record<Tugas["status"], string> = {
  Belum: "bg-[#fef3c7] text-[#92400e]",
  Proses: "bg-[#dbeafe] text-[#1e40af]",
  Selesai: "bg-[#dcfce7] text-[#166534]",
};
