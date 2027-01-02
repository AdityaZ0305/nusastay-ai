import { NextResponse } from 'next/server';
import { generateWithOpenRouter } from '@/lib/agent/orchestrator';

const SYSTEM_INSTRUCTION = 'Kamu adalah NusaBuddy, asisten virtual NusaStay AI. Jawab dengan ramah dalam Bahasa Indonesia. Jangan mengarang informasi spesifik penginapan yang tidak diberikan.';

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => ({}));
    const message =
      typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string'
        ? body.message.trim()
        : '';
    if (!message) {
      return NextResponse.json({ ok: false, error: 'Pesan wajib diisi.' }, { status: 400 });
    }

    const reply = await generateWithOpenRouter(message, SYSTEM_INSTRUCTION);
    return NextResponse.json({ ok: true, reply });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada AI Agent.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
