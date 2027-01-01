import { NextResponse } from 'next/server';
import { runNewReservationAgent } from '@/lib/agent/orchestrator';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const reservationId = body.reservationId || 'RES-20261226-01';

    const result = await runNewReservationAgent(reservationId);

    return NextResponse.json({
      ok: true,
      workflow: 'NEW_RESERVATION',
      ...result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada AI Agent.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}