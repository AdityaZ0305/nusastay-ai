import 'dotenv/config';
import { runNewReservationAgent } from './orchestrator';
import { sendGuestAccess, simulateOwnerApprove } from './tools';

async function main() {
  console.log('=== 1. MENJALANKAN WORKFLOW B (NEW RESERVATION AGENT) ===');
  const hasil = await runNewReservationAgent('RES-20261226-01');

  console.log('\n--- JEJAK EKSEKUSI TOOLS (AUDIT LOG) ---');
  console.dir(hasil.executionLogs, { depth: null });

  console.log('\n--- RINGKASAN AI KE PEMILIK ---');
  console.log(hasil.finalAnswer);

  const approvalLog = hasil.executionLogs.find(
    (l) => l.toolName === 'createCompositeApprovalRequest'
  );

  if (approvalLog) {
    const approvalId = String(approvalLog.output.approvalId);
    const payload = approvalLog.output.payload as {
      credentialId: string;
      guideId: string;
    };

    console.log(`\n=== 2. UJI HUMAN-IN-THE-LOOP AKSES TAMU (${approvalId}) ===`);

    // Tes A: Coba kirim akses SEBELUM disetujui pemilik (harus ditolak!)
    try {
      await sendGuestAccess(payload.credentialId, payload.guideId, approvalId);
    } catch (e: unknown) {
      console.log('Tes Tanpa Persetujuan ->', (e as Error).message);
    }

    // Tes B: Pemilik menyetujui di Approval Center
    simulateOwnerApprove(approvalId);
    const sent = await sendGuestAccess(payload.credentialId, payload.guideId, approvalId);
    console.log('Tes Setelah Disetujui Pemilik ->', sent);
  }
}

main().catch(console.error);