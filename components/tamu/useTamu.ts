"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { tamuAktif } from "@/lib/services/tamu";

/** Halaman tamu hanya untuk yang sudah masuk; yang belum diarahkan ke halaman masuk */
export function useTamu() {
  const router = useRouter();
  const [tamu, setTamu] = useState<ReturnType<typeof tamuAktif>>(null);
  useEffect(() => {
    const t = tamuAktif();
    if (t) setTamu(t);
    else router.replace("/tamu/masuk");
  }, [router]);
  return tamu;
}
