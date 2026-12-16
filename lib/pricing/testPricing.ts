import { calculateDynamicPrice } from './calculateDynamicPrice';

const hasil = calculateDynamicPrice({
  basePrice: 400000,
  currentPrice: 400000,
  floorPrice: 300000,
  ceilingPrice: 600000,
  occupancyRate: 82,
  daysUntilStay: 5,
  isWeekend: true,
  isHoliday: true,
  eventImpact: 'NONE',
  competitorMedian: 450000,
});

console.log('=== HASIL SIMULASI DYNAMIC PRICING ===');
console.dir(hasil, { depth: null });