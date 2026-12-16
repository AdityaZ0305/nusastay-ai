import { calculateDynamicPrice } from '../pricing/calculateDynamicPrice';
import { ApprovalItem, RoomContext } from './types';

// Penyimpanan sementara di memori (nanti diganti query Supabase oleh Backend)
const mockApprovals: Map<string, ApprovalItem> = new Map();

// [CLASS R - BACA] Mengambil data kamar & kondisi pasar
export async function getRoomMarketContext(roomId: string, targetDate: string): Promise<RoomContext> {
  // Simulasi data kamar dari database
  return {
    roomId,
    roomName: 'Vila Melati 01',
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
  };
}

// [CLASS C - HITUNG] Menghitung rekomendasi harga deterministik
export function computeRoomPricing(context: RoomContext) {
  return calculateDynamicPrice({
    basePrice: context.basePrice,
    currentPrice: context.currentPrice,
    floorPrice: context.floorPrice,
    ceilingPrice: context.ceilingPrice,
    occupancyRate: context.occupancyRate,
    daysUntilStay: context.daysUntilStay,
    isWeekend: context.isWeekend,
    isHoliday: context.isHoliday,
    eventImpact: context.eventImpact,
    competitorMedian: context.competitorMedian,
  });
}

// [CLASS D - DRAF] Membuat tugas housekeeping otomatis (berisiko rendah -> langsung jalan)
export async function createHousekeepingTask(roomId: string, reservationId: string, dueTime: string) {
  return {
    taskId: `HK-${Date.now()}`,
    roomId,
    reservationId,
    dueTime,
    status: 'ASSIGNED',
    assignedStaff: 'Budi (Housekeeping)',
  };
}

// [CLASS D - DRAF] Mengajukan permintaan persetujuan ke pemilik (Human-in-the-Loop)
export async function createApprovalRequest(
  actionType: ApprovalItem['actionType'],
  summary: string,
  payload: Record<string, unknown>,
  rationale: string
): Promise<ApprovalItem> {
  const approvalId = `APR-${Math.floor(1000 + Math.random() * 9000)}`;
  const item: ApprovalItem = {
    approvalId,
    actionType,
    status: 'PENDING',
    summary,
    payload,
    rationale,
    createdAt: new Date().toISOString(),
  };
  mockApprovals.set(approvalId, item);
  return item;
}

// [CLASS W - KRITIS] Mengubah harga kamar (DITOLAK jika tidak ada approvalId berstatus APPROVED)
export async function updateRoomPrice(roomId: string, newPrice: number, approvalId: string) {
  const approval = mockApprovals.get(approvalId);
  if (!approval || approval.status !== 'APPROVED') {
    throw new Error(`AKSES DITOLAK: Approval ID '${approvalId}' tidak valid atau belum disetujui pemilik.`);
  }
  return {
    status: 'APPLIED',
    roomId,
    appliedPrice: newPrice,
    approvedBy: 'Owner',
    executedAt: new Date().toISOString(),
  };
}

// Fungsi bantuan simulasi tombol "Setujui" dari pemilik (untuk testing)
export function simulateOwnerApprove(approvalId: string) {
  const item = mockApprovals.get(approvalId);
  if (item) {
    item.status = 'APPROVED';
  }
  return item;
}