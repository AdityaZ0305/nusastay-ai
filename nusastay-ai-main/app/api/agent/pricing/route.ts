import { NextResponse } from 'next/server';
import { runDynamicPricingAgent } from '@/lib/agent/orchestrator';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const roomId = body.roomId || 'room-01';
    const targetDate = body.targetDate || '2026-12-26';

    const instruction = `Analisis kondisi pasar untuk kamar ${roomId} pada tanggal ${targetDate} dan ajukan penyesuaian harga jika diperlukan.`;
    const result = await runDynamicPricingAgent(instruction);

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