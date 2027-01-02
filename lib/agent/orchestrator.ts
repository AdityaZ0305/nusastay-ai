import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import {
  getRoomMarketContext,
  computeRoomPricing,
  getReservationData,
  createHousekeepingTask,
  assignHousekeepingStaff,
  generateCheckinGuide,
  generateAccessCode,
  createApprovalRequest,
} from './tools';
import { RoomContext, ToolExecutionLog } from './types';
import { kamarAwal } from '@/lib/data/properti';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL_ID = 'gemini-3.5-flash-lite';
export const DEMO_RESERVATION_ID = 'RES-20261226-01';
async function generateWithRetry(
  params: Parameters<typeof ai.models.generateContent>[0],
  maxRetries = 3
) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      if ((status === 503 || status === 429) && attempt < maxRetries) {
        const delayMs = attempt * 2000; // 2 detik, lalu 4 detik
        console.warn(`[Retry ${attempt}/${maxRetries}] Server sibuk (${status}), mencoba ulang dalam ${delayMs / 1000}s...`);
        await new Promise((res) => setTimeout(res, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Gagal terhubung ke LLM setelah beberapa kali percobaan.');
}

export async function generateWithOpenRouter(message: string, systemInstruction: string): Promise<string> {
  if (!process.env.OPENROUTER_API_KEY) throw new Error('OPENROUTER_API_KEY belum dikonfigurasi.');
  const models = (process.env.OPENROUTER_FALLBACK_MODELS ?? '')
    .split(',')
    .map((model) => model.trim())
    .filter(Boolean);
  if (!models.length) throw new Error('OPENROUTER_FALLBACK_MODELS belum dikonfigurasi.');
  if (models.some((model) => !model.endsWith(':free') || model.replace(/^~/, '').split('/')[0].toLowerCase() === 'google')) {
    throw new Error('Model fallback harus berakhiran :free dan bukan dari Google.');
  }

  let lastError = 'Tidak ada model fallback yang merespons.';
  for (const model of models) {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: message },
        ],
      }),
    });
    const data: unknown = await response.json().catch(() => null);
    const result = typeof data === 'object' && data !== null
      ? data as { choices?: Array<{ message?: { content?: unknown } }>; error?: { message?: unknown } }
      : null;
    if (!response.ok) {
      const errorMessage = typeof result?.error?.message === 'string'
        ? result.error.message
        : `OpenRouter gagal (${response.status}).`;
      if (response.status === 429 || response.status >= 500) {
        lastError = errorMessage;
        continue;
      }
      throw new Error(errorMessage);
    }
    if (!result) throw new Error('Respons OpenRouter tidak valid.');
    const answer = result.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) throw new Error('OpenRouter tidak menghasilkan jawaban.');
    return answer.trim();
  }
  throw new Error(`Semua model fallback OpenRouter gagal: ${lastError}`);
}

// --- DEKLARASI TOOLS WORKFLOW A (DYNAMIC PRICING) ---
const pricingToolsDeclaration: FunctionDeclaration[] = [
  {
    name: 'getRoomMarketContext',
    description: 'Membaca data kondisi kamar saat ini, okupansi, hari libur/akhir pekan, dan median harga kompetitor.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        roomId: { type: Type.STRING },
        targetDate: { type: Type.STRING },
      },
      required: ['roomId', 'targetDate'],
    },
  },
  {
    name: 'computeRoomPricing',
    description: 'Menghitung rekomendasi harga dinamis secara deterministik berdasarkan data pasar kamar.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        roomId: { type: Type.STRING },
        roomName: { type: Type.STRING },
        basePrice: { type: Type.NUMBER },
        currentPrice: { type: Type.NUMBER },
        floorPrice: { type: Type.NUMBER },
        ceilingPrice: { type: Type.NUMBER },
        occupancyRate: { type: Type.NUMBER },
        daysUntilStay: { type: Type.NUMBER },
        isWeekend: { type: Type.BOOLEAN },
        isHoliday: { type: Type.BOOLEAN },
        eventImpact: { type: Type.STRING },
        competitorMedian: { type: Type.NUMBER },
      },
      required: [
        'roomId', 'roomName', 'basePrice', 'currentPrice', 'floorPrice',
        'ceilingPrice', 'occupancyRate', 'daysUntilStay', 'isWeekend', 'isHoliday', 'eventImpact',
      ],
    },
  },
  {
    name: 'createApprovalRequest',
    description: 'Mengajukan draf perubahan harga ke Approval Center pemilik properti.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        roomId: { type: Type.STRING },
        recommendedPrice: { type: Type.NUMBER },
        rationale: { type: Type.STRING },
      },
      required: ['summary', 'roomId', 'recommendedPrice', 'rationale'],
    },
  },
];

// --- DEKLARASI TOOLS WORKFLOW B (NEW RESERVATION AUTOMATION) ---
const reservationToolsDeclaration: FunctionDeclaration[] = [
  {
    name: 'getReservationData',
    description: 'Mengambil detail reservasi terkonfirmasi (kamar, jadwal check-in/out, bahasa tamu).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reservationId: { type: Type.STRING },
      },
      required: ['reservationId'],
    },
  },
  {
    name: 'createHousekeepingTask',
    description: 'Membuat tugas kebersihan kamar otomatis berdasarkan jam check-out sebelumnya dan jam check-in tamu.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        roomId: { type: Type.STRING },
        reservationId: { type: Type.STRING },
        checkInDate: { type: Type.STRING },
        previousCheckOutTime: { type: Type.STRING },
        checkInTime: { type: Type.STRING },
      },
      required: ['roomId', 'reservationId', 'checkInDate', 'previousCheckOutTime', 'checkInTime'],
    },
  },
  {
    name: 'assignHousekeepingStaff',
    description: 'Menugaskan staf kebersihan yang tersedia pada taskId housekeeping.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        taskId: { type: Type.STRING },
      },
      required: ['taskId'],
    },
  },
  {
    name: 'generateCheckinGuide',
    description: 'Menyusun draf panduan self check-in sesuai bahasa tamu.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reservationId: { type: Type.STRING },
        language: { type: Type.STRING, description: 'id atau en' },
      },
      required: ['reservationId', 'language'],
    },
  },
  {
    name: 'generateAccessCode',
    description: 'Membuat kredensial kode akses berjangka dalam status DRAFT (kode PIN terenkripsi).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        reservationId: { type: Type.STRING },
        validFrom: { type: Type.STRING },
        validUntil: { type: Type.STRING },
      },
      required: ['reservationId', 'validFrom', 'validUntil'],
    },
  },
  {
    name: 'createCompositeApprovalRequest',
    description: 'Membuat permintaan persetujuan komposit di Approval Center sebelum mengirim akses ke tamu.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        reservationId: { type: Type.STRING },
        credentialId: { type: Type.STRING },
        guideId: { type: Type.STRING },
        taskId: { type: Type.STRING },
        rationale: { type: Type.STRING },
      },
      required: ['summary', 'reservationId', 'credentialId', 'guideId', 'taskId', 'rationale'],
    },
  },
];

// --- RUNNER WORKFLOW A ---
export async function runDynamicPricingAgent(roomId: string, targetDate?: string) {
  const room = kamarAwal.find((item) => item.id === roomId);
  if (!room) throw new Error('Kamar tidak ditemukan.');
  if (!targetDate) throw new Error('Tanggal target wajib diisi.');

  const marketContext = await getRoomMarketContext(room.id, targetDate);
  const roomContext: RoomContext = {
    ...marketContext,
    roomId: room.id,
    roomName: room.nama,
    basePrice: room.harga,
    currentPrice: room.harga,
  };
  if (
    ![roomContext.basePrice, roomContext.currentPrice, roomContext.floorPrice, roomContext.ceilingPrice].every(Number.isFinite) ||
    roomContext.currentPrice <= 0 ||
    roomContext.floorPrice > roomContext.ceilingPrice
  ) {
    throw new Error('Data harga kamar tidak valid.');
  }
  const pricingResult = computeRoomPricing(roomContext);
  const logs: ToolExecutionLog[] = [];
  let stepCount = 0;
  let contextRead = false;
  let pricingCalculated = false;
  let approvalDraft: Record<string, unknown> | undefined;

  const systemInstruction = `Kamu adalah AI Revenue & Operations Agent untuk NusaStay AI.
1. Panggil 'getRoomMarketContext' untuk membaca data kamar.
2. Panggil 'computeRoomPricing' untuk menghitung harga secara matematis.
3. Jika 'shouldRecommend' bernilai true, panggil 'createApprovalRequest'.
4. Berikan ringkasan singkat dalam Bahasa Indonesia untuk pemilik.`;

  const contents: Array<Record<string, unknown>> = [
    { role: 'user', parts: [{ text: `Analisis kamar ${room.nama} pada ${targetDate}.` }] },
  ];

  while (stepCount < 6) {
    stepCount++;
    const response = await generateWithRetry({
      model: MODEL_ID,
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: pricingToolsDeclaration }],
        temperature: 0.1,
      },
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    const functionCalls = parts.filter((p) => p.functionCall);

    if (functionCalls.length === 0) {
      return {
        finalAnswer: parts.map((p) => p.text || '').join(''),
        executionLogs: logs,
      };
    }

    contents.push({ role: 'model', parts });
    const functionResponses = [];

    for (const part of functionCalls) {
      const call = part.functionCall!;
      let toolResult: Record<string, unknown> = {};
      let toolInput: Record<string, unknown> = {};
      let status: ToolExecutionLog['status'] = 'SUCCESS';

      if (call.name === 'getRoomMarketContext') {
        contextRead = true;
        toolInput = { roomId: room.id, targetDate };
        toolResult = roomContext as unknown as Record<string, unknown>;
      } else if (call.name === 'computeRoomPricing') {
        if (!contextRead) throw new Error('Konteks kamar harus dibaca sebelum menghitung harga.');
        pricingCalculated = true;
        toolInput = { roomId: room.id, targetDate };
        toolResult = pricingResult as unknown as Record<string, unknown>;
      } else if (call.name === 'createApprovalRequest') {
        if (!pricingCalculated) throw new Error('Harga harus dihitung sebelum membuat draf persetujuan.');
        const price = pricingResult.recommendedPrice;
        const minimumPrice = Math.max(roomContext.floorPrice, roomContext.currentPrice * 0.8);
        const maximumPrice = Math.min(roomContext.ceilingPrice, roomContext.currentPrice * 1.2);
        const approved =
          pricingResult.shouldRecommend &&
          Math.abs(pricingResult.changePct) >= 3 &&
          Number.isFinite(price) &&
          price >= minimumPrice &&
          price <= maximumPrice;
        if (!approved) {
          status = 'BLOCKED_NO_APPROVAL';
          toolInput = { roomId: room.id, recommendedPrice: price };
          toolResult = { status: 'BLOCKED', reason: 'Harga tidak memenuhi kriteria atau batas persetujuan.' };
        } else {
          toolInput = { roomId: room.id, recommendedPrice: price };
          approvalDraft ??= await createApprovalRequest(
            'UPDATE_PRICE',
            `Rekomendasi harga ${room.nama} pada ${targetDate}`,
            { roomId: room.id, newPrice: price },
            `Perubahan ${pricingResult.changePct}% dari harga saat ini; berada dalam batas harga kamar.`
          ) as unknown as Record<string, unknown>;
          toolResult = approvalDraft;
        }
      } else {
        throw new Error(`Tool AI tidak diizinkan: ${String(call.name)}.`);
      }

      logs.push({
        step: stepCount,
        toolName: call.name!,
        input: toolInput,
        output: toolResult,
        status,
        timestamp: new Date().toISOString(),
      });

      functionResponses.push({
        functionResponse: { name: call.name, response: toolResult },
      });
    }

    contents.push({ role: 'user', parts: functionResponses });
  }

  throw new Error('Workflow A melebihi batas iterasi.');
}

// --- RUNNER WORKFLOW B ---
export async function runNewReservationAgent(reservationId: string) {
  const reservation = await getReservationData(reservationId);
  if (
    reservationId !== DEMO_RESERVATION_ID ||
    reservation.reservationId !== reservationId ||
    reservation.status !== 'CONFIRMED'
  ) {
    throw new Error('Reservasi tidak ditemukan atau belum terkonfirmasi.');
  }

  const logs: ToolExecutionLog[] = [];
  let stepCount = 0;
  let reservationRead = false;
  let housekeepingTask: Awaited<ReturnType<typeof createHousekeepingTask>> | undefined;
  let housekeepingAssignment: Awaited<ReturnType<typeof assignHousekeepingStaff>> | undefined;
  let checkinGuide: Awaited<ReturnType<typeof generateCheckinGuide>> | undefined;
  let accessCredential: Awaited<ReturnType<typeof generateAccessCode>> | undefined;
  let approvalDraft: Record<string, unknown> | undefined;

  const systemInstruction = `Kamu adalah AI Operations Agent NusaStay AI yang menangani reservasi baru.
Jalankan tahapan berikut secara berurutan:
1. Panggil 'getReservationData' untuk melihat detail reservasi.
2. Panggil 'createHousekeepingTask' lalu 'assignHousekeepingStaff' untuk memastikan kamar siap sebelum tamu datang.
3. Panggil 'generateCheckinGuide' dan 'generateAccessCode' untuk menyiapkan paket self check-in berstatus DRAFT.
4. Terakhir, panggil 'createCompositeApprovalRequest' agar pemilik bisa meninjau kesiapan kamar dan menyetujui pengiriman akses tamu. Kamu DILARANG mengirim akses ke tamu secara langsung.
5. Jelaskan ringkasan tindakan yang sudah disiapkan dalam Bahasa Indonesia.`;

  const contents: Array<Record<string, unknown>> = [
    { role: 'user', parts: [{ text: `Proses otomatisasi operasional untuk reservasi baru dengan ID: ${reservationId}` }] },
  ];

  while (stepCount < 8) {
    stepCount++;
    const response = await generateWithRetry({
      model: MODEL_ID,
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: reservationToolsDeclaration }],
        temperature: 0.1,
      },
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    const functionCalls = parts.filter((p) => p.functionCall);

    if (functionCalls.length === 0) {
      return {
        finalAnswer: parts.map((p) => p.text || '').join(''),
        executionLogs: logs,
      };
    }

    contents.push({ role: 'model', parts });
    const functionResponses = [];

    for (const part of functionCalls) {
      const call = part.functionCall!;
      let toolResult: Record<string, unknown> = {};
      let toolInput: Record<string, unknown> = {};

      if (call.name === 'getReservationData') {
        reservationRead = true;
        toolInput = { reservationId };
        toolResult = reservation as unknown as Record<string, unknown>;
      } else if (call.name === 'createHousekeepingTask') {
        if (!reservationRead || housekeepingTask) throw new Error('Draf housekeeping tidak sesuai urutan workflow.');
        housekeepingTask = await createHousekeepingTask(
          reservation.roomId,
          reservation.reservationId,
          reservation.checkInDate,
          reservation.previousCheckOutTime,
          reservation.checkInTime
        );
        toolInput = {
          roomId: reservation.roomId,
          reservationId: reservation.reservationId,
          checkInDate: reservation.checkInDate,
          previousCheckOutTime: reservation.previousCheckOutTime,
          checkInTime: reservation.checkInTime,
        };
        toolResult = housekeepingTask as unknown as Record<string, unknown>;
      } else if (call.name === 'assignHousekeepingStaff') {
        if (!housekeepingTask || housekeepingAssignment) throw new Error('Penugasan housekeeping tidak sesuai urutan workflow.');
        housekeepingAssignment = await assignHousekeepingStaff(housekeepingTask.taskId);
        toolInput = { taskId: housekeepingTask.taskId };
        toolResult = housekeepingAssignment as unknown as Record<string, unknown>;
      } else if (call.name === 'generateCheckinGuide') {
        if (!housekeepingAssignment || checkinGuide) throw new Error('Panduan check-in tidak sesuai urutan workflow.');
        checkinGuide = await generateCheckinGuide(reservation.reservationId, reservation.guestLanguage);
        toolInput = { reservationId: reservation.reservationId, language: reservation.guestLanguage };
        toolResult = checkinGuide as unknown as Record<string, unknown>;
      } else if (call.name === 'generateAccessCode') {
        if (!checkinGuide || accessCredential) throw new Error('Draf kode akses tidak sesuai urutan workflow.');
        accessCredential = await generateAccessCode(
          reservation.reservationId,
          reservation.checkInDate,
          reservation.checkOutDate
        );
        toolInput = {
          reservationId: reservation.reservationId,
          validFrom: reservation.checkInDate,
          validUntil: reservation.checkOutDate,
        };
        toolResult = accessCredential as unknown as Record<string, unknown>;
      } else if (call.name === 'createCompositeApprovalRequest') {
        if (!housekeepingTask || !housekeepingAssignment || !checkinGuide || !accessCredential) {
          throw new Error('Persetujuan reservasi tidak sesuai urutan workflow.');
        }
        toolInput = {
          reservationId: reservation.reservationId,
          credentialId: accessCredential.credentialId,
          guideId: checkinGuide.guideId,
          taskId: housekeepingTask.taskId,
        };
        if (!approvalDraft) {
          const created = await createApprovalRequest(
            'COMPOSITE_RESERVATION',
            `Kesiapan reservasi ${reservation.reservationId}`,
            toolInput,
            'Tinjau draf housekeeping, panduan check-in, dan kode akses.'
          );
          approvalDraft = created as unknown as Record<string, unknown>;
        }
        toolResult = approvalDraft;
      } else {
        throw new Error(`Tool AI tidak diizinkan: ${String(call.name)}.`);
      }

      logs.push({
        step: stepCount,
        toolName: call.name!,
        input: toolInput,
        output: toolResult,
        status: 'SUCCESS',
        timestamp: new Date().toISOString(),
      });

      functionResponses.push({
        functionResponse: { name: call.name, response: toolResult },
      });
    }

    contents.push({ role: 'user', parts: functionResponses });
  }

  throw new Error('Workflow B melebihi batas iterasi.');
}