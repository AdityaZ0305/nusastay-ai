export async function tanya(pesan: string): Promise<string> {
  const response = await fetch("/api/agent/nusabuddy", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: pesan }),
  });
  const data: unknown = await response.json().catch(() => null);
  if (typeof data !== "object" || data === null) {
    throw new Error("Respons NusaBuddy tidak valid.");
  }
  const result = data as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(typeof result.error === "string" ? result.error : "Gagal menghubungi NusaBuddy.");
  }
  if (typeof result.reply !== "string") {
    throw new Error("Respons NusaBuddy tidak berisi jawaban.");
  }
  return result.reply;
}
