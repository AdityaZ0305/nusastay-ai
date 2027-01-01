// DATA CONTOH sesuai desain Figma. Nanti diganti data dari API/database,
// bentuk datanya dibiarkan sama supaya komponen tidak perlu diubah.

export const pemilik = { nama: "Budi Santoso", panggilan: "Budi", peran: "Pemilik", kota: "Kuta" };

export const statistik = { okupansi: 78, selisihOkupansi: 6, reservasiMasuk: 5, menungguAkses: 2, kamarKotor: 3 };

export const okupansiMingguan = [
  { hari: "Sen", nilai: 62 },
  { hari: "Sel", nilai: 70 },
  { hari: "Rab", nilai: 65 },
  { hari: "Kam", nilai: 74 },
  { hari: "Jum", nilai: 81 },
  { hari: "Sab", nilai: 78 },
  { hari: "Min", nilai: 85 },
];

export const approvalMenunggu = [
  { id: "harga-melati-01", judul: "Naikkan harga Kamar Melati 01 jadi Rp 420.000", keterangan: "Harga Libur akhir tahun" },
  { id: "akses-rina", judul: "Kirim kode akses ke Rina Putri", keterangan: "Checked-in 22 Desember 2026" },
];

export const aktivitasAgen = [
  { id: "a1", judul: "Analisis harga selesai", status: "Berhasil" },
  { id: "a2", judul: "Draf kode akses dibuat", status: "Draf" },
] as const;

export const housekeepingHariIni = [
  { id: "h1", kamar: "Kamar Melati 01", keterangan: "Staf: Sari - check-out 11.00", status: "Belum" },
  { id: "h2", kamar: "Kamar Anggrek 03", keterangan: "Staf: Made - selesai 09.30", status: "Selesai" },
] as const;
