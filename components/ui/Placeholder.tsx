import Link from "next/link";

export function Placeholder({ judul }: { judul: string }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-bold">{judul}</h1>
        <p className="mt-2 text-muted">Halaman ini menunggu desain Figma.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand underline">Kembali ke awal</Link>
      </div>
    </main>
  );
}
