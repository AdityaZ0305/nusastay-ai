export interface RoomContext {
  roomId: string;
  roomName: string;
  basePrice: number;
  currentPrice: number;
  floorPrice: number;
  ceilingPrice: number;
  occupancyRate: number;
  daysUntilStay: number;
  isWeekend: boolean;
  isHoliday: boolean;
  eventImpact: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  competitorMedian?: number;
}

export interface ReservationContext {
  reservationId: string;
  roomId: string;
  roomName: string;
  guestName: string;
  guestLanguage: 'id' | 'en';
  checkInDate: string;
  checkOutDate: string;
  checkInTime: string;          // Misal: "14:00"
  previousCheckOutTime: string; // Misal: "12:00"
  numGuests: number;
  status: 'CONFIRMED' | 'CANCELLED';
}

export interface HousekeepingTask {
  taskId: string;
  roomId: string;
  reservationId: string;
  windowStart: string;
  dueAt: string;
  priority: 'NORMAL' | 'HIGH';
  status: 'PENDING_ASSIGNMENT' | 'ASSIGNED' | 'COMPLETED';
  assignedStaffId?: string;
  assignedStaffName?: string;
  warning?: string;
}

export interface ApprovalItem {
  approvalId: string;
  actionType: 'UPDATE_PRICE' | 'SEND_ACCESS' | 'COMPOSITE_RESERVATION';
  status: 'PENDING' | 'APPROVED' | 'MODIFIED' | 'REJECTED' | 'EXPIRED';
  summary: string;
  payload: Record<string, unknown>;
  rationale: string;
  createdAt: string;
}

export interface ToolExecutionLog {
  step: number;
  toolName: string;
  input: Record<string, unknown>;
  output: Record<string, unknown>;
  status: 'SUCCESS' | 'BLOCKED_NO_APPROVAL' | 'ERROR';
  timestamp: string;
}