import { NextResponse } from 'next/server';
import {
  simulateOwnerApprove,
  updateRoomPrice,
  sendGuestAccess,
} from '@/lib/agent/tools';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { approvalId, actionType, payload } = body;

    if (!approvalId || !actionType) {
      return NextResponse.json(
        { ok: false, error: 'approvalId dan actionType wajib diisi.' },
        { status: 400 }
      );
    }

    // Validasi & ubah status approval menjadi APPROVED
    const approvedItem = simulateOwnerApprove(approvalId);
    if (!approvedItem) {
      return NextResponse.json(
        { ok: false, error: `Approval ID '${approvalId}' tidak ditemukan di sesi memori saat ini.` },
        { status: 404 }
      );
    }

    let executionResult;
    if (actionType === 'UPDATE_PRICE') {
      executionResult = await updateRoomPrice(
        payload.roomId,
        Number(payload.newPrice),
        approvalId
      );
    } else if (actionType === 'COMPOSITE_RESERVATION' || actionType === 'SEND_ACCESS') {
      executionResult = await sendGuestAccess(
        payload.credentialId,
        payload.guideId,
        approvalId
      );
    }

    return NextResponse.json({
      ok: true,
      approval: approvedItem,
      executionResult,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Gagal mengeksekusi persetujuan.';
    return NextResponse.json({ ok: false, error: message }, { status: 403 });
  }
}