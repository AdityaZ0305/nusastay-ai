// Data contoh. Nanti diganti dengan data dari database.

export type Kamar = {
  id: string;
  nama: string;
  tipe: string;
  deskripsi: string;
  harga: number; // Rupiah per malam
  status: string;
  foto: string[];
  posisiFoto?: string; // bagian foto yang tampil di kartu
};

export const KUNCI_KAMAR = "nusastay-kamar";

export const kamarAwal: Kamar[] = [
  {
    id: "melati-01",
    nama: "Melati 01",
    tipe: "Suite",
    deskripsi: "King-Sized Bed, AC, 1 Meja Kerja, 3 Kursi, 2 Lemari, Kamar Mandi, Wifi, TV.",
    harga: 350000,
    status: "Tersedia",
    foto: ["/images/kamar/melati-01-full.jpg"],
    posisiFoto: "center 67%",
  },
  {
    id: "melati-02",
    nama: "Melati 02",
    tipe: "Twin",
    deskripsi: "2 Twin beds, AC, 1 sofa, 1 meja, 2 Lemari, Kamar Mandi, Wifi, TV.",
    harga: 300000,
    status: "Terisi",
    foto: ["/images/kamar/melati-02-full.jpg"],
    posisiFoto: "center 80%",
  },
  {
    id: "anggrek-03",
    nama: "Anggrek 03",
    tipe: "Bunk (2)",
    deskripsi: "2 Bunk Beds, AC, 1 Meja Kerja, 2 Kursi, 1 Lemari, Kamar Mandi, Wifi, TV.",
    harga: 280000,
    status: "Dibersihkan",
    foto: ["/images/kamar/anggrek-03-full.jpg"],
    posisiFoto: "center 59%",
  },
  {
    id: "kenanga-04",
    nama: "Kenanga 04",
    tipe: "Bunk (4)",
    deskripsi: "4 Bunk Beds, AC, 2 Meja Kerja, 2 Kursi, 2 Lemari, Kamar Mandi, Wifi, TV.",
    harga: 450000,
    status: "Renovasi",
    foto: ["/images/kamar/kenanga-04-full.jpg"],
    posisiFoto: "center 51%",
  },
];

export const daftarStaf = [
  { nama: "Sari Wulandari", peran: "Housekeeping", status: "Aktif" },
  { nama: "Made Arta", peran: "Housekeeping", status: "Aktif" },
  { nama: "Putu Dewi", peran: "Resepsionis", status: "Cuti" },
];
