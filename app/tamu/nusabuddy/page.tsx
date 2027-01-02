"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { TOMBOL_TAMU } from "@/components/tamu/HeaderTamu";
import { useTamu } from "@/components/tamu/useTamu";
import { tanya } from "@/lib/services/nusabuddy";

type Pesan = { dari: "tamu" | "buddy"; teks: string };

export default function NusaBuddyPage() {
  const tamu = useTamu();
  const [pesan, setPesan] = useState<Pesan[]>([]);
  const [isi, setIsi] = useState("");
  const [menunggu, setMenunggu] = useState(false);
  const ujung = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ujung.current?.scrollIntoView({ block: "end" });
  }, [pesan]);

  async function kirim(e?: FormEvent) {
    e?.preventDefault();
    const teks = isi.trim();
    if (!teks || menunggu) return;
    setIsi("");
    setMenunggu(true);
    setPesan((s) => [...s, { dari: "tamu", teks }]);
    let jawaban = "Maaf, aku gagal menjawab. Coba lagi.";
    try {
      jawaban = await tanya(teks);
    } catch {}
    setPesan((s) => [...s, { dari: "buddy", teks: jawaban }]);
    setMenunggu(false);
  }

  if (!tamu) return null;

  return (
    <main className="flex h-dvh flex-col bg-[#f2f8f7] p-3 text-ink sm:p-5">
      <div>
        <Link href="/tamu" className={`${TOMBOL_TAMU} inline-flex`}>← Kembali ke halaman utama</Link>
      </div>
      <div className="flex min-h-0 flex-1 gap-3">
        <div className="min-w-0 flex-1 overflow-y-auto py-4" aria-live="polite">
          {pesan.map((m, i) => (
            <p
              key={i}
              className={`mb-2 w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line shadow-sm ${
                m.dari === "tamu" ? "ml-auto bg-brand text-white" : "bg-white"
              }`}
            >
              {m.teks}
            </p>
          ))}
          <div ref={ujung} />
        </div>
        <Image src="/images/nusabuddy.png" alt="NusaBuddy" width={296} height={296} unoptimized className="size-[110px] self-end mix-blend-multiply sm:size-[296px]" />
      </div>
      <form onSubmit={kirim} className="rounded-lg border border-brand-line p-3">
        <textarea
          aria-label="Pesan untuk NusaBuddy"
          rows={3}
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              kirim();
            }
          }}
          placeholder="Yuk, mulai percakapan dengan NusaBuddy !"
          className="block w-full resize-none bg-transparent text-sm text-brand-dark outline-none placeholder:text-brand-dark"
        />
        <div className="flex justify-end">
          <button type="submit" disabled={menunggu} className={`${TOMBOL_TAMU} disabled:opacity-60`}>Kirim</button>
        </div>
      </form>
    </main>
  );
}
