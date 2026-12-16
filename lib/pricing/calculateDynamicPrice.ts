export type EventImpact = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';

export interface PricingInput {
  basePrice: number;          // Harga dasar kamar (misal: 400000)
  currentPrice: number;       // Harga yang sedang aktif saat ini
  floorPrice: number;         // Batas harga bawah pemilik
  ceilingPrice: number;       // Batas harga atas pemilik
  occupancyRate: number;      // Persentase okupansi (0 - 100)
  daysUntilStay: number;      // Jarak hari menuju tanggal menginap (H-x)
  isWeekend: boolean;         // true jika Jumat atau Sabtu
  isHoliday: boolean;         // true jika libur nasional / long weekend
  eventImpact: EventImpact;   // Dampak event lokal
  competitorMedian?: number;  // Opsional: median harga kompetitor
}

export interface FactorBreakdown {
  factor: string;
  adjustmentPct: number;
  reason: string;
}

export interface PricingResult {
  currentPrice: number;
  recommendedPrice: number;
  changePct: number;
  shouldRecommend: boolean;   // false jika perubahan < 3%
  guardrailApplied: string[]; // Catatan jika terkena batas bawah/atas/siklus
  factors: FactorBreakdown[];
}

export function calculateDynamicPrice(input: PricingInput): PricingResult {
  const factors: FactorBreakdown[] = [];
  const guardrailApplied: string[] = [];
  let totalAdjPct = 0;

  // 1. Faktor Okupansi
  if (input.occupancyRate < 40) {
    totalAdjPct -= 5;
    factors.push({
      factor: 'Okupansi Rendah',
      adjustmentPct: -5,
      reason: `Okupansi ${input.occupancyRate}% (< 40%)`,
    });
  } else if (input.occupancyRate >= 70 && input.occupancyRate <= 84) {
    totalAdjPct += 10;
    factors.push({
      factor: 'Okupansi Tinggi',
      adjustmentPct: 10,
      reason: `Okupansi ${input.occupancyRate}% (70–84%)`,
    });
  } else if (input.occupancyRate >= 85) {
    totalAdjPct += 20;
    factors.push({
      factor: 'Okupansi Sangat Tinggi',
      adjustmentPct: 20,
      reason: `Okupansi ${input.occupancyRate}% (>= 85%)`,
    });
  }

  // 2. Kamar Kosong Mendekati Tanggal (Last-Minute)
  if (input.daysUntilStay <= 3 && input.occupancyRate < 50) {
    totalAdjPct -= 8;
    factors.push({
      factor: 'Promo Mendadak',
      adjustmentPct: -8,
      reason: `H-${input.daysUntilStay} dengan okupansi < 50%`,
    });
  }

  // 3. Akhir Pekan (Jumat & Sabtu)
  if (input.isWeekend) {
    totalAdjPct += 5;
    factors.push({
      factor: 'Akhir Pekan',
      adjustmentPct: 5,
      reason: 'Tarif khusus Jumat/Sabtu',
    });
  }

  // 4. Libur Nasional / Long Weekend
  if (input.isHoliday) {
    totalAdjPct += 10;
    factors.push({
      factor: 'Hari Libur',
      adjustmentPct: 10,
      reason: 'Libur nasional atau akhir pekan panjang',
    });
  }

  // 5. Event Lokal
  const eventMap: Record<EventImpact, number> = {
    NONE: 0,
    LOW: 3,
    MEDIUM: 8,
    HIGH: 15,
  };
  if (input.eventImpact !== 'NONE') {
    const adj = eventMap[input.eventImpact];
    totalAdjPct += adj;
    factors.push({
      factor: 'Event Lokal',
      adjustmentPct: adj,
      reason: `Event lokal dampak ${input.eventImpact}`,
    });
  }

  // 6. Posisi terhadap Median Kompetitor
  if (input.competitorMedian && input.competitorMedian > 0) {
    const ratio = input.currentPrice / input.competitorMedian;
    if (ratio < 0.9) {
      totalAdjPct += 5;
      factors.push({
        factor: 'Kompetitor',
        adjustmentPct: 5,
        reason: 'Harga saat ini di bawah 90% median kompetitor',
      });
    } else if (ratio > 1.1) {
      totalAdjPct -= 5;
      factors.push({
        factor: 'Kompetitor',
        adjustmentPct: -5,
        reason: 'Harga saat ini di atas 110% median kompetitor',
      });
    }
  }

  // Guardrail 1: Total penyesuaian dibatasi antara -25% dan +40% dari basePrice
  if (totalAdjPct < -25) {
    totalAdjPct = -25;
    guardrailApplied.push('Dibatasi penyesuaian minimum -25% dari harga dasar');
  } else if (totalAdjPct > 40) {
    totalAdjPct = 40;
    guardrailApplied.push('Dibatasi penyesuaian maksimum +40% dari harga dasar');
  }

  let rawPrice = input.basePrice * (1 + totalAdjPct / 100);

  // Guardrail 2: Batasi terhadap floorPrice dan ceilingPrice pemilik
  if (rawPrice < input.floorPrice) {
    rawPrice = input.floorPrice;
    guardrailApplied.push(
      `Menyentuh batas harga bawah (Rp${input.floorPrice.toLocaleString('id-ID')})`
    );
  } else if (rawPrice > input.ceilingPrice) {
    rawPrice = input.ceilingPrice;
    guardrailApplied.push(
      `Menyentuh batas harga atas (Rp${input.ceilingPrice.toLocaleString('id-ID')})`
    );
  }

  // Guardrail 3: Maksimum perubahan ±20% per siklus dibanding currentPrice
  const maxCycleUp = input.currentPrice * 1.2;
  const maxCycleDown = input.currentPrice * 0.8;
  if (rawPrice > maxCycleUp) {
    rawPrice = maxCycleUp;
    guardrailApplied.push('Dibatasi kenaikan maksimal +20% per siklus');
  } else if (rawPrice < maxCycleDown) {
    rawPrice = maxCycleDown;
    guardrailApplied.push('Dibatasi penurunan maksimal -20% per siklus');
  }

  // Pembulatan ke kelipatan Rp5.000 terdekat
  const recommendedPrice = Math.round(rawPrice / 5000) * 5000;
  const changePct = Number(
    (((recommendedPrice - input.currentPrice) / input.currentPrice) * 100).toFixed(2)
  );

  // Perubahan di bawah 3% tidak direkomendasikan
  const shouldRecommend = Math.abs(changePct) >= 3;

  return {
    currentPrice: input.currentPrice,
    recommendedPrice,
    changePct,
    shouldRecommend,
    guardrailApplied,
    factors,
  };
}