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

export interface ApprovalItem {
  approvalId: string;
  actionType: 'UPDATE_PRICE' | 'SEND_ACCESS' | 'COMPOSITE_RESERVATION';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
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