export function Alert({ pesan, jenis = "error" }: { pesan?: string; jenis?: "error" | "sukses" }) {
  if (!pesan) return null;
  const gaya = jenis === "error" ? "bg-red-50 text-red-700" : "bg-brand-soft text-brand-dark";
  return <p role="alert" className={`rounded-[10px] px-3.5 py-2 text-sm ${gaya}`}>{pesan}</p>;
}
