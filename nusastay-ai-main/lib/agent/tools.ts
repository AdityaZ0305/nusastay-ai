import crypto from 'crypto';
import { calculateDynamicPrice } from '../pricing/calculateDynamicPrice';
import {
  ApprovalItem,
  HousekeepingTask,
  ReservationContext,
  RoomContext,
} from './types';

// Penyimpanan sementara di memori (nanti dihubungkan ke Supabase oleh Backend)
const mockApprovals = new Map<string, ApprovalItem>();
const mockTasks = new Map<string, HousekeepingTask>();
const mockCredentials = new Map<
  string,
  { credentialId: string; reservationId: string; secretPin: string; validFrom: string; validUntil: string; status: string }
>();
const mockGuides = new Map<
  string,
  { guideId: string; reservationId: string; language: string; content: string; status: string }
>();

// ================= [CLASS R - BACA] =================

export async function getRoomMarketContext(roomId: string, targetDate: string): Promise<RoomContext> {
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

export async function getReservationData(reservationId: string): Promise<ReservationContext> {
  return {
    reservationId,
    roomId: 'room-01',
    roomName: 'Vila Melati 01',
    guestName: 'Raka Pratama',
    guestLanguage: 'id',
    checkInDate: '2026-12-26',
    checkOutDate: '2026-12-28',
    checkInTime: '14:00',
    previousCheckOutTime: '12:00',
    numGuests: 2,
    status: 'CONFIRMED',
  };
}

// ================= [CLASS C - HITUNG] =================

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

// ================= [CLASS D - DRAF & OPERASIONAL RISIKO RENDAH] =================

export async function createHousekeepingTask(
  roomId: string,
  reservationId: string,
  checkInDate: string,
  previousCheckOutTime: string,
  checkInTime: string
): Promise<HousekeepingTask> {
  // Tenggat = jam check-in dikurangi penyangga 60 menit (sesuai Bab 4.4 B)
  const [inHour, inMin] = checkInTime.split(':').map(Number);
  const [outHour, outMin] = previousCheckOutTime.split(':').map(Number);

  const dueHour = inHour - 1;
  const dueAt = `${checkInDate}T${String(dueHour).padStart(2, '0')}:${String(inMin).padStart(2, '0')}:00`;
  const windowStart = `${checkInDate}T${previousCheckOutTime}:00`;

  const availableMinutes = (dueHour * 60 + inMin) - (outHour * 60 + outMin);
  const isTightWindow = availableMinutes < 90;

  const taskId = `HK-${Math.floor(1000 + Math.random() * 9000)}`;
  const task: HousekeepingTask = {
    taskId,
    roomId,
    reservationId,
    windowStart,
    dueAt,
    priority: isTightWindow ? 'HIGH' : 'NORMAL',
    status: 'PENDING_ASSIGNMENT',
    ...(isTightWindow && {
      warning: `Jendela pembersihan singkat (${availableMinutes} menit < standar 90 menit)`,
    }),
  };

  mockTasks.set(taskId, task);
  return task;
}

export async function assignHousekeepingStaff(taskId: string) {
  const task = mockTasks.get(taskId);
  if (!task) {
    throw new Error(`Tugas housekeeping '${taskId}' tidak ditemukan.`);
  }

  task.status = 'ASSIGNED';
  task.assignedStaffId = 'staff-01';
  task.assignedStaffName = 'Budi Santoso';

  return {
    taskId: task.taskId,
    assignedStaffId: task.assignedStaffId,
    assignedStaffName: task.assignedStaffName,
    status: task.status,
    reason: 'Staf tersedia dengan beban tugas terendah pada tanggal target',
  };
}

export async function generateCheckinGuide(reservationId: string, language: 'id' | 'en') {
  const guideId = `GUIDE-${Math.floor(1000 + Math.random() * 9000)}`;
  const content =
    language === 'id'
      ? 'Selamat datang di Vila Melati 01. Check-in mulai pukul 14:00 WITA. Gunakan PIN pintu pada halaman akses Anda.'
      : 'Welcome to Vila Melati 01. Check-in starts at 14:00 WITA. Use the door PIN provided on your access page.';

  mockGuides.set(guideId, {
    guideId,
    reservationId,
    language,
    content,
    status: 'DRAFT',
  });

  return {
    guideId,
    reservationId,
    language,
    status: 'DRAFT',
  };
}

export async function generateAccessCode(
  reservationId: string,
  validFrom: string,
  validUntil: string
) {
  const credentialId = `CRED-${Math.floor(1000 + Math.random() * 9000)}`;
  // Pembangkit acak kriptografis 6 digit (nilai PIN disimpan internal, TIDAK dikembalikan ke LLM)
  const secretPin = String(crypto.randomInt(100000, 999999));

  mockCredentials.set(credentialId, {
    credentialId,
    reservationId,
    secretPin,
    validFrom,
    validUntil,
    status: 'DRAFT',
  });

  return {
    credentialId,
    reservationId,
    validFrom,
    validUntil,
    status: 'DRAFT',
    securityNote: 'Kode PIN dibuat terenkripsi dan disembunyikan dari konteks LLM.',
  };
}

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

// ================= [CLASS W - KRITIS / WAJIB APPROVAL] =================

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

export async function sendGuestAccess(credentialId: string, guideId: string, approvalId: string) {
  const approval = mockApprovals.get(approvalId);
  if (!approval || approval.status !== 'APPROVED') {
    throw new Error(`AKSES DITOLAK: Approval ID '${approvalId}' belum disetujui pemilik. Akses tamu ditahan.`);
  }

  const cred = mockCredentials.get(credentialId);
  const guide = mockGuides.get(guideId);
  if (!cred || !guide) {
    throw new Error('Kredensial atau panduan check-in tidak ditemukan.');
  }

  cred.status = 'SENT';
  guide.status = 'SENT';
  const guestToken = crypto.randomBytes(16).toString('hex');

  return {
    status: 'SENT',
    credentialId,
    guideId,
    guestLink: `https://nusastay.app/checkin/${guestToken}`,
    validFrom: cred.validFrom,
    validUntil: cred.validUntil,
    sentAt: new Date().toISOString(),
  };
}

// Fungsi bantuan simulasi tombol "Setujui" dari pemilik
export function simulateOwnerApprove(approvalId: string) {
  const item = mockApprovals.get(approvalId);
  if (item) {
    item.status = 'APPROVED';
  }
  return item;
}