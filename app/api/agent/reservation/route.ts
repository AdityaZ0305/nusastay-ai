import { NextResponse } from 'next/server';
import { DEMO_RESERVATION_ID, runNewReservationAgent } from '@/lib/agent/orchestrator';

function isValidReservationId(value: string): boolean {
  const match = /^RES-(\d{4})(\d{2})(\d{2})-(\d{2})$/.exec(value);
  if (!match || Number(match[4]) < 1) return false;
  const date = `${match[1]}-${match[2]}-${match[3]}`;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    const reservationId =
      typeof body === 'object' && body !== null && !Array.isArray(body) && 'reservationId' in body
        ? body.reservationId
        : null;
    if (typeof reservationId !== 'string' || !isValidReservationId(reservationId)) {
      return NextResponse.json({ ok: false, error: 'ID reservasi tidak valid.' }, { status: 400 });
    }
    if (reservationId !== DEMO_RESERVATION_ID) {
      return NextResponse.json({ ok: false, error: 'Reservasi tidak ditemukan.' }, { status: 404 });
    }

    // TODO: Replace demo fixture validation with authenticated server-side reservation lookup.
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