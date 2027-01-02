"use client";

import { useEffect, useState } from "react";
import { susunRingkasan, type Ringkasan } from "@/lib/data/ringkasan";

/** null sebelum dibaca di browser; diperbarui berkala dan saat data berubah di tab lain */
export function useRingkasan() {
  const [data, setData] = useState<Ringkasan | null>(null);
  useEffect(() => {
    const muat = () => setData(susunRingkasan());
    muat();
    const jeda = setInterval(muat, 5_000);
    window.addEventListener("storage", muat);
    window.addEventListener("focus", muat);
    return () => {
      clearInterval(jeda);
      window.removeEventListener("storage", muat);
      window.removeEventListener("focus", muat);
    };
  }, []);
  return data;
}
