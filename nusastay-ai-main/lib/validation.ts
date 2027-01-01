// Validasi di sisi tampilan saja. Backend WAJIB memvalidasi ulang.
export type Errors = Record<string, string>;

export const cek = {
  wajib: (v: string) => (v.trim() ? "" : "Wajib diisi"),
  email: (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Format email tidak valid"),
  sandi: (v: string) => (v.length >= 8 ? "" : "Minimal 8 karakter"),
  sama: (a: string, b: string) => (a && a === b ? "" : "Kata sandi tidak sama"),
  whatsapp: (v: string) =>
    /^(\+62|62|0)8\d{7,11}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Contoh: 0812 3456 7890",
  idPenginapan: (v: string) =>
    /^[a-z0-9]{4,30}$/.test(v) ? "" : "4-30 karakter, huruf kecil dan angka tanpa spasi",
};

/** Membuang field tanpa error, supaya Object.keys(...).length bisa dipakai */
export const bersihkan = (e: Errors): Errors => Object.fromEntries(Object.entries(e).filter(([, v]) => v));
