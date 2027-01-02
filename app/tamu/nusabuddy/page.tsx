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
  }, [pesan, menunggu]);

  async function kirim(e?: FormEvent) {
    e?.preventDefault();
    const teks = isi.trim();
    if (!teks || menunggu) return;
    setIsi("");
    setMenunggu(true);
    setPesan((s) => [...s, { dari: "tamu", teks }]);
    let jawaban = "Maaf, aku gagal menjawab. Coba lagi.";
    try {
      // Jeda minimum agar animasi terlihat selama jawaban masih contoh; hapus bila AI sudah tersambung
      [jawaban] = await Promise.all([tanya(teks), new Promise((r) => setTimeout(r, 1500))]);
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
          {menunggu && (
            <div role="status" aria-label="NusaBuddy sedang mengetik" className="mb-2 flex w-fit gap-1.5 rounded-2xl bg-white px-4 py-3.5 shadow-sm">
              {[0, 150, 300].map((d) => (
                <span key={d} className="buddy-titik size-2 rounded-full bg-brand" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          )}
          <div ref={ujung} />
        </div>
        {pesan.length === 0 && (
          <p className="relative mb-16 w-56 shrink-0 self-end rounded-2xl border border-brand/30 bg-white px-4 py-3 text-justify text-sm leading-relaxed font-normal text-brand shadow-sm sm:mb-40 sm:w-72 sm:text-base">
            Halo, aku NusaBuddy, yuk kita mulai percakapannya, apa yang ingin Anda tanyakan?
            <span aria-hidden className="absolute top-1/2 -right-[7px] size-3 -translate-y-1/2 rotate-45 border-t border-r border-brand/30 bg-white" />
          </p>
        )}
        <Image src="/images/nusabuddy.png" alt="NusaBuddy" width={296} height={296} unoptimized className={`size-[110px] shrink-0 self-end mix-blend-multiply brightness-[1.03] sm:size-[296px] ${menunggu ? "buddy-bekerja" : ""}`} />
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
