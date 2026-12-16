import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import {
  getRoomMarketContext,
  computeRoomPricing,
  createApprovalRequest,
} from './tools';
import { RoomContext, ToolExecutionLog } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 1. Deklarasi Tools yang boleh dilihat & dipanggil oleh Gemini
const agentToolsDeclaration: FunctionDeclaration[] = [
  {
    name: 'getRoomMarketContext',
    description:
      'Membaca data kondisi kamar saat ini, okupansi, hari libur/akhir pekan, dan median harga kompetitor.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        roomId: { type: Type.STRING, description: 'ID kamar, contoh: room-01' },
        targetDate: { type: Type.STRING, description: 'Tanggal target menginap (YYYY-MM-DD)' },
      },
      required: ['roomId', 'targetDate'],
    },
  },
  {
    name: 'computeRoomPricing',
    description:
      'Menghitung rekomendasi harga dinamis secara deterministik berdasarkan data pasar kamar.',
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
        eventImpact: { type: Type.STRING, description: 'NONE, LOW, MEDIUM, atau HIGH' },
        competitorMedian: { type: Type.NUMBER },
      },
      required: [
        'roomId',
        'roomName',
        'basePrice',
        'currentPrice',
        'floorPrice',
        'ceilingPrice',
        'occupancyRate',
        'daysUntilStay',
        'isWeekend',
        'isHoliday',
        'eventImpact',
      ],
    },
  },
  {
    name: 'createApprovalRequest',
    description:
      'Mengajukan draf perubahan harga ke Approval Center pemilik properti (Human-in-the-Loop). Wajib dipanggil jika shouldRecommend bernilai true.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: 'Ringkasan singkat perubahan harga' },
        roomId: { type: Type.STRING, description: 'ID kamar' },
        recommendedPrice: { type: Type.NUMBER, description: 'Harga baru yang direkomendasikan' },
        rationale: { type: Type.STRING, description: 'Alasan lengkap berdasarkan faktor okupansi, libur, dan kompetitor' },
      },
      required: ['summary', 'roomId', 'recommendedPrice', 'rationale'],
    },
  },
];

// 2. Fungsi Utama Menjalankan Siklus Otonom Agen
export async function runDynamicPricingAgent(userInstruction: string) {
  const logs: ToolExecutionLog[] = [];
  let stepCount = 0;

  const systemInstruction = `Kamu adalah AI Revenue & Operations Agent untuk NusaStay AI.
Tugasmu menganalisis tarif kamar penginapan mikro dan menyiapkan draf rekomendasi harga.
ATURAN WAJIB:
1. Selalu panggil 'getRoomMarketContext' terlebih dahulu untuk mengambil data kamar.
2. Setelah mendapat data kamar, panggil 'computeRoomPricing' untuk menghitung harga rekomendasi secara matematis (jangan pernah menghitung harga sendiri).
3. Jika 'shouldRecommend' bernilai true, panggil 'createApprovalRequest' agar masuk ke antrean persetujuan pemilik. Kamu dilarang mengubah harga secara permanen tanpa persetujuan pemilik.
4. Akhiri dengan ringkasan singkat dan jelas dalam Bahasa Indonesia untuk pemilik properti.`;

  // Simpan riwayat percakapan agar agen bisa melakukan multi-step tool calling
  const contents: Array<Record<string, unknown>> = [
    { role: 'user', parts: [{ text: userInstruction }] },
  ];

  while (stepCount < 6) {
    stepCount++;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: agentToolsDeclaration }],
        temperature: 0.1,
      },
    });

    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const functionCalls = parts.filter((p) => p.functionCall);

    // Jika Gemini sudah selesai memanggil tools dan memberikan jawaban teks akhir
    if (functionCalls.length === 0) {
      const finalAnswer = parts.map((p) => p.text || '').join('');
      return {
        finalAnswer,
        executionLogs: logs,
      };
    }

    // Masukkan respons model (permintaan functionCall) ke riwayat
    contents.push({ role: 'model', parts });

    // Eksekusi setiap tool yang diminta Gemini
    const functionResponses = [];

    for (const part of functionCalls) {
      const call = part.functionCall!;
      const args = (call.args || {}) as Record<string, unknown>;
      let toolResult: Record<string, unknown> = {};

      try {
        if (call.name === 'getRoomMarketContext') {
          const data = await getRoomMarketContext(
            String(args.roomId),
            String(args.targetDate)
          );
          toolResult = data as unknown as Record<string, unknown>;
        } else if (call.name === 'computeRoomPricing') {
          const res = computeRoomPricing(args as unknown as RoomContext);
          toolResult = res as unknown as Record<string, unknown>;
        } else if (call.name === 'createApprovalRequest') {
          const approval = await createApprovalRequest(
            'UPDATE_PRICE',
            String(args.summary),
            { roomId: args.roomId, newPrice: args.recommendedPrice },
            String(args.rationale)
          );
          toolResult = approval as unknown as Record<string, unknown>;
        }

        logs.push({
          step: stepCount,
          toolName: call.name!,
          input: args,
          output: toolResult,
          status: 'SUCCESS',
          timestamp: new Date().toISOString(),
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        toolResult = { error: msg };
        logs.push({
          step: stepCount,
          toolName: call.name!,
          input: args,
          output: toolResult,
          status: 'ERROR',
          timestamp: new Date().toISOString(),
        });
      }

      functionResponses.push({
        functionResponse: {
          name: call.name,
          response: toolResult,
        },
      });
    }

    // Kirim hasil eksekusi tool kembali ke Gemini untuk langkah reasoning berikutnya
    contents.push({ role: 'user', parts: functionResponses });
  }

  throw new Error('Agen melebihi batas maksimum iterasi.');
}