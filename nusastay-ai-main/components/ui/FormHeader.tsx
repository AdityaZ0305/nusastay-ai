export function FormHeader({ judul, keterangan }: { judul: string; keterangan: React.ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="text-3xl font-bold text-shadow-figma">{judul}</h1>
      <p className="mt-1.5 text-sm text-shadow-figma">{keterangan}</p>
    </header>
  );
}
