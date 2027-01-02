import { NextResponse } from 'next/server';
import { kamarAwal } from '@/lib/data/properti';
import { runDynamicPricingAgent } from '@/lib/agent/orchestrator';

export async function POST(req: Request) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ ok: false, error: 'Body permintaan tidak valid.' }, { status: 400 });
    }
    const request =
      typeof body === 'object' && body !== null && !Array.isArray(body)
        ? body as Record<string, unknown>
        : {};
    const roomId = request.roomId === undefined ? kamarAwal[0]?.id : request.roomId;
    const targetDate = request.targetDate === undefined ? new Date().toISOString().slice(0, 10) : request.targetDate;
    if (typeof roomId !== 'string' || typeof targetDate !== 'string') {
      return NextResponse.json({ ok: false, error: 'ID kamar dan tanggal target tidak valid.' }, { status: 400 });
    }
    const room = kamarAwal.find((item) => item.id === roomId.trim());
    if (!room) {
      return NextResponse.json({ ok: false, error: 'Kamar tidak ditemukan.' }, { status: 404 });
    }

    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(targetDate)
      ? new Date(`${targetDate}T00:00:00.000Z`)
      : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== targetDate) {
      return NextResponse.json({ ok: false, error: 'Tanggal target harus berformat YYYY-MM-DD.' }, { status: 400 });
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const daysAhead = (parsedDate.getTime() - today.getTime()) / 86_400_000;
    if (daysAhead < 0 || daysAhead > 365) {
      return NextResponse.json({ ok: false, error: 'Tanggal target harus antara hari ini dan 365 hari ke depan.' }, { status: 400 });
    }

    // TODO: Add real server-side owner/staff authorization before creating approval drafts.
    const result = await runDynamicPricingAgent(room.id, targetDate);

    return NextResponse.json({
      ok: true,
      workflow: 'DYNAMIC_PRICING',
      ...result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada AI Agent.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}