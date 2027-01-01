// Data contoh sesuai desain Figma. Tanggal memakai format YYYY-MM-DD.

export const STATUS_RESERVASI = ["Pending", "Terkonfirmasi", "Check-in", "Check-out"] as const;

export type Reservasi = {
  id: string;
  nama: string;
  kamarId: string;
  checkIn: string;
  checkOut: string;
  status: (typeof STATUS_RESERVASI)[number];
};

export const KUNCI_RESERVASI = "nusastay-reservasi";

export const reservasiAwal: Reservasi[] = [
  { id: "r-doni", nama: "Doni", kamarId: "melati-01", checkIn: "2026-12-20", checkOut: "2026-12-21", status: "Check-out" },
  { id: "r-rina", nama: "Rina Putri", kamarId: "melati-01", checkIn: "2026-12-22", checkOut: "2026-12-24", status: "Terkonfirmasi" },
  { id: "r-agus", nama: "Agus Pratama", kamarId: "melati-02", checkIn: "2026-12-21", checkOut: "2026-12-23", status: "Check-in" },
  { id: "r-maya", nama: "Maya Sari", kamarId: "anggrek-03", checkIn: "2026-12-23", checkOut: "2026-12-26", status: "Pending" },
  { id: "r-mina", nama: "Mina", kamarId: "kenanga-04", checkIn: "2026-12-19", checkOut: "2026-12-20", status: "Check-out" },
];
