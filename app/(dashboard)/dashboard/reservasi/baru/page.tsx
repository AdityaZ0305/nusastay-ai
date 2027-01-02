"use client";

import { useDasarReservasi } from "@/components/reservasi/useDasarReservasi";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TombolNotifikasi } from "@/components/properti/TombolNotifikasi";
import { FormReservasi } from "@/components/reservasi/FormReservasi";
import { IkonBuat } from "@/components/reservasi/icons";
import { KUNCI_KAMAR, kamarAwal } from "@/lib/data/properti";
import { KUNCI_BUKA_MINGGU, bacaReservasi, reservasiAwal, tambahReservasi, type ReservasiBaru } from "@/lib/data/reservasi";
import { baca } from "@/lib/penyimpanan";

export default function BuatReservasiPage() {
  const dasar = useDasarReservasi();
  const router = useRouter();
  const [kamar, setKamar] = useState(kamarAwal);
  const [reservasi, setReservasi] = useState(reservasiAwal);

  useEffect(() => {
    setKamar(baca(KUNCI_KAMAR, kamarAwal));
    setReservasi(bacaReservasi());
  }, []);

  function simpan(r: ReservasiBaru) {
    if (!tambahReservasi(r)) return false;
    sessionStorage.setItem(KUNCI_BUKA_MINGGU, r.checkIn);
    router.push(dasar);
    return true;
  }

  return (
    <div className="text-ink lg:mr-[21px]">
      <header className="flex items-center justify-between gap-3 pt-[15px]">
        <h1 className="flex items-center gap-3 pl-4 text-[30px] leading-10 font-bold text-shadow-figma">
          <IkonBuat className="size-8" /> Buat Reservasi
        </h1>
        <TombolNotifikasi />
      </header>
      <FormReservasi kamar={kamar} reservasi={reservasi} onSimpan={simpan} />
    </div>
  );
}
