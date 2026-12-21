/**
 * Pemanggil Gemini bersama. Server-only.
 *
 * Google memensiunkan model secara berkala (gemini-2.5-flash dihentikan per
 * Desember 2026), jadi nama model tidak dikunci: dicoba berurutan dari
 * GEMINI_MODEL (opsional), alias "gemini-flash-latest", lalu cadangan.
 * Model yang sudah tidak ada dilewati otomatis; error lain diterjemahkan ke
 * pesan yang bisa dipahami tim Humas.
 */

export class AssistUnavailableError extends Error {}

const FALLBACK_MODELS = ["gemini-flash-latest", "gemini-3.5-flash", "gemini-2.5-flash"];

/** Model yang berhasil terakhir kali (per proses) supaya tidak mencoba ulang dari awal. */
let lastGood: string | null = null;

export function aiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function models(): string[] {
  const own = process.env.GEMINI_MODEL?.trim();
  return [...new Set([lastGood, own, ...FALLBACK_MODELS].filter((m): m is string => Boolean(m)))];
}

function statusOf(err: unknown): { code: number; text: string } {
  const e = err as { status?: number; code?: number; message?: string };
  const text = String(e?.message ?? err);
  const code = Number(e?.status ?? e?.code ?? (text.match(/"code"\s*:\s*(\d{3})/)?.[1] ?? 0));
  return { code, text };
}

function friendly(err: unknown): Error {
  const { code, text } = statusOf(err);
  if (code === 400 && /API_KEY_INVALID|API key not valid/i.test(text))
    return new AssistUnavailableError("Kunci AI (GEMINI_API_KEY) tidak valid. Minta admin membuat kunci baru di Google AI Studio.");
  if (code === 401 || code === 403)
    return new AssistUnavailableError("Kunci AI ditolak Google (izin/akses). Periksa GEMINI_API_KEY di Vercel.");
  if (code === 429) return new Error("Kuota AI sedang habis. Coba lagi beberapa menit lagi.");
  if (code >= 500) return new Error("Layanan AI Google sedang gangguan. Coba lagi sebentar.");
  return new Error("AI gagal menjawab. Coba lagi atau tulis manual.");
}

type Contents = string | { role: string; parts: object[] }[];

export async function generate(contents: Contents, opts: { json?: boolean } = {}): Promise<string> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key)
    throw new AssistUnavailableError(
      "AI belum tersambung: admin perlu mengisi GEMINI_API_KEY di Vercel (Settings → Environment Variables), lalu redeploy.",
    );
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: key });
  let lastErr: unknown = null;
  for (const model of models()) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents,
        config: opts.json ? { responseMimeType: "application/json" } : undefined,
      });
      lastGood = model;
      return (res.text ?? "").trim();
    } catch (err) {
      lastErr = err;
      const { code, text } = statusOf(err);
      // Model sudah dipensiunkan / tidak dikenal: coba model berikutnya.
      if (code === 404 || /not found|no longer available|is not supported/i.test(text)) continue;
      console.error("[ai] gagal", model, code, text.slice(0, 300));
      throw friendly(err);
    }
  }
  console.error("[ai] semua model gagal", statusOf(lastErr).text.slice(0, 300));
  throw new Error("Model AI tidak tersedia. Isi GEMINI_MODEL di Vercel dengan model Gemini yang masih aktif.");
}
