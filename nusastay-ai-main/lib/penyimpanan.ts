/** Baca daftar dari localStorage; pakai data cadangan kalau kosong, rusak, atau diblokir */
export function baca<T>(kunci: string, cadangan: T[]): T[] {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci) ?? "null");
    return Array.isArray(isi) ? isi : cadangan;
  } catch {
    return cadangan;
  }
}
