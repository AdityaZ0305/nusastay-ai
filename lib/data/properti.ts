// Data contoh. Nanti diganti dengan data dari database.

export type Kamar = {
  id: string;
  nama: string;
  tipe: string;
  deskripsi: string;
  harga: number; // Rupiah per malam
  status: string;
  foto: string[];
};

export const kamarAwal: Kamar[] = [
  { id: "melati-01", nama: "Melati 01", tipe: "Suite", deskripsi: "Queen Bed, AC, Meja Kerja, Kamar Mandi, Wifi.", harga: 350000, status: "Tersedia", foto: ["/images/kamar/melati-01.jpg"] },
  { id: "melati-02", nama: "Melati 02", tipe: "Twin", deskripsi: "2 Single Bed, Kelambu, AC, Kamar Mandi, Wifi.", harga: 300000, status: "Tersedia", foto: ["/images/kamar/melati-02.jpg"] },
  { id: "anggrek-03", nama: "Anggrek 03", tipe: "Bunk Bedroom", deskripsi: "Ranjang Susun, Kipas Angin, Lemari, Wifi.", harga: 280000, status: "Tersedia", foto: ["/images/kamar/anggrek-03.jpg"] },
  { id: "kenanga-04", nama: "Kenanga 04", tipe: "Bunk Bedroom", deskripsi: "2 Ranjang Susun, AC, Kamar Mandi, Wifi.", harga: 450000, status: "Tersedia", foto: ["/images/kamar/kenanga-04.jpg"] },
];

export const daftarStaf = [
  { nama: "Sari Wulandari", peran: "Housekeeping", status: "Aktif" },
  { nama: "Made Arta", peran: "Housekeeping", status: "Aktif" },
  { nama: "Putu Dewi", peran: "Resepsionis", status: "Cuti" },
];
