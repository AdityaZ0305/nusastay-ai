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

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL_ID = 'gemini-3.5-flash-lite';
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
export async function runDynamicPricingAgent(userInstruction: string) {
  const logs: ToolExecutionLog[] = [];
  let stepCount = 0;

  const systemInstruction = `Kamu adalah AI Revenue & Operations Agent untuk NusaStay AI.
1. Panggil 'getRoomMarketContext' untuk membaca data kamar.
2. Panggil 'computeRoomPricing' untuk menghitung harga secara matematis.
3. Jika 'shouldRecommend' bernilai true, panggil 'createApprovalRequest'.
4. Berikan ringkasan singkat dalam Bahasa Indonesia untuk pemilik.`;

  const contents: Array<Record<string, unknown>> = [
    { role: 'user', parts: [{ text: userInstruction }] },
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
      const args = (call.args || {}) as Record<string, unknown>;
      let toolResult: Record<string, unknown> = {};

      if (call.name === 'getRoomMarketContext') {
        toolResult = (await getRoomMarketContext(String(args.roomId), String(args.targetDate))) as unknown as Record<string, unknown>;
      } else if (call.name === 'computeRoomPricing') {
        toolResult = computeRoomPricing(args as unknown as RoomContext) as unknown as Record<string, unknown>;
      } else if (call.name === 'createApprovalRequest') {
        toolResult = (await createApprovalRequest(
          'UPDATE_PRICE',
          String(args.summary),
          { roomId: args.roomId, newPrice: args.recommendedPrice },
          String(args.rationale)
        )) as unknown as Record<string, unknown>;
      }

      logs.push({
        step: stepCount,
        toolName: call.name!,
        input: args,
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

  throw new Error('Workflow A melebihi batas iterasi.');
}

// --- RUNNER WORKFLOW B ---
export async function runNewReservationAgent(reservationId: string) {
  const logs: ToolExecutionLog[] = [];
  let stepCount = 0;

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
      const args = (call.args || {}) as Record<string, unknown>;
      let toolResult: Record<string, unknown> = {};

      if (call.name === 'getReservationData') {
        toolResult = (await getReservationData(String(args.reservationId))) as unknown as Record<string, unknown>;
      } else if (call.name === 'createHousekeepingTask') {
        toolResult = (await createHousekeepingTask(
          String(args.roomId),
          String(args.reservationId),
          String(args.checkInDate),
          String(args.previousCheckOutTime),
          String(args.checkInTime)
        )) as unknown as Record<string, unknown>;
      } else if (call.name === 'assignHousekeepingStaff') {
        toolResult = (await assignHousekeepingStaff(String(args.taskId))) as unknown as Record<string, unknown>;
      } else if (call.name === 'generateCheckinGuide') {
        const lang = args.language === 'en' ? 'en' : 'id';
        toolResult = (await generateCheckinGuide(String(args.reservationId), lang)) as unknown as Record<string, unknown>;
      } else if (call.name === 'generateAccessCode') {
        toolResult = (await generateAccessCode(
          String(args.reservationId),
          String(args.validFrom),
          String(args.validUntil)
        )) as unknown as Record<string, unknown>;
      } else if (call.name === 'createCompositeApprovalRequest') {
        toolResult = (await createApprovalRequest(
          'COMPOSITE_RESERVATION',
          String(args.summary),
          {
            reservationId: args.reservationId,
            credentialId: args.credentialId,
            guideId: args.guideId,
            taskId: args.taskId,
          },
          String(args.rationale)
        )) as unknown as Record<string, unknown>;
      }

      logs.push({
        step: stepCount,
        toolName: call.name!,
        input: args,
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