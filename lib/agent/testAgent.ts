import 'dotenv/config';
import { runDynamicPricingAgent } from './orchestrator';
import { simulateOwnerApprove, updateRoomPrice } from './tools';

async function main() {
  console.log('=== 1. MENJALANKAN AI AGENT ===');
  const hasil = await runDynamicPricingAgent(
    'Tolong cek kondisi pasar untuk kamar room-01 pada tanggal 2026-12-26 dan ajukan penyesuaian harga jika diperlukan.'
  );

  console.log('\n--- JEJAK EKSEKUSI TOOLS (AUDIT LOG) ---');
  console.dir(hasil.executionLogs, { depth: null });

  console.log('\n--- JAWABAN AKHIR AI KE PEMILIK ---');
  console.log(hasil.finalAnswer);

  // Cari log createApprovalRequest untuk simulasi tombol "Approve" pemilik
  const approvalLog = hasil.executionLogs.find(
    (l) => l.toolName === 'createApprovalRequest'
  );

  if (approvalLog) {
    const approvalId = String(approvalLog.output.approvalId);
    const payload = approvalLog.output.payload as { roomId: string; newPrice: number };

    console.log(`\n=== 2. UJI HUMAN-IN-THE-LOOP (APPROVAL ID: ${approvalId}) ===`);

    // Tes A: Coba ubah harga SEBELUM disetujui pemilik (harus ditolak!)
    try {
      await updateRoomPrice(payload.roomId, payload.newPrice, approvalId);
    } catch (e: unknown) {
      console.log('Tes Tanpa Persetujuan ->', (e as Error).message);
    }

    // Tes B: Pemilik menekan tombol Setujui, lalu eksekusi ulang
    simulateOwnerApprove(approvalId);
    const applied = await updateRoomPrice(payload.roomId, payload.newPrice, approvalId);
    console.log('Tes Setelah Disetujui Pemilik ->', applied);
  }
}

main().catch(console.error);