/**
 * Pemanggil Gemini bersama. Server-only.
 *
 * Google memensiunkan model secara berkala (gemini-2.5-flash dihentikan per
 * Desember 2026), jadi nama model tidak dikunci di kode. Daftar model yang
 * benar-benar aktif untuk kunci ini diambil dari Google (disimpan 6 jam), lalu
 * dipilih model "flash" stabil terbaru. GEMINI_MODEL (opsional) selalu
 * didahulukan. Bila satu model ditolak karena sudah tidak ada, model
 * berikutnya dicoba otomatis.
 */

export class AssistUnavailableError extends Error {}

const API = "https://generativelanguage.googleapis.com/v1beta";
const STATIC_FALLBACK = ["gemini-flash-latest", "gemini-3.5-flash", "gemini-3-flash", "gemini-2.5-flash"];

let discovered: { at: number; models: string[] } | null = null;
let lastGood: string | null = null;
/** Ringkasan kegagalan terakhir per model (tanpa rahasia) untuk diagnosis di /api/auth/health. */
let failures: string[] = [];

function apiKey() {
  return process.env.GEMINI_API_KEY?.trim() || "";
}

export function aiConfigured(): boolean {
  return Boolean(apiKey());
}

type ListedModel = { name?: string; supportedGenerationMethods?: string[] };

/** Model yang bisa generateContent untuk kunci ini (tanpa awalan "models/"). */
async function availableModels(): Promise<string[] | null> {
  if (discovered && Date.now() - discovered.at < 6 * 3600_000) return discovered.models;
  try {
    const out: string[] = [];
    let token = "";
    for (let page = 0; page < 5; page++) {
      const res = await fetch(`${API}/models?pageSize=1000${token ? `&pageToken=${token}` : ""}`, {
        headers: { "x-goog-api-key": apiKey() },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const j = (await res.json()) as { models?: ListedModel[]; nextPageToken?: string };
      for (const m of j.models ?? [])
        if (m.name && m.supportedGenerationMethods?.includes("generateContent")) out.push(m.name.replace(/^models\//, ""));
      if (!j.nextPageToken) break;
      token = encodeURIComponent(j.nextPageToken);
    }
    discovered = { at: Date.now(), models: out };
    return out;
  } catch {
    return null;
  }
}

function version(name: string): number {
  const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : 0;
}

/** Urutan model: GEMINI_MODEL → flash stabil terbaru → alias flash-latest → flash-lite → cadangan. */
export function rankModels(available: string[] | null, own?: string): string[] {
  const list: string[] = [];
  if (own) list.push(own);
  if (available?.length) {
    const stable = (re: RegExp) =>
      available.filter((n) => re.test(n) && !/preview|exp|tts|image|audio|live|embedding|thinking/i.test(n)).sort((a, b) => version(b) - version(a));
    list.push(...stable(/^gemini-\d+(\.\d+)?-flash(-\d{3})?$/));
    if (available.includes("gemini-flash-latest")) list.push("gemini-flash-latest");
    list.push(...stable(/^gemini-\d+(\.\d+)?-flash-lite(-\d{3})?$/));
    if (available.includes("gemini-flash-lite-latest")) list.push("gemini-flash-lite-latest");
  } else {
    list.push(...STATIC_FALLBACK);
  }
  return [...new Set(list)];
}

async function models(): Promise<string[]> {
  const ranked = rankModels(await availableModels(), process.env.GEMINI_MODEL?.trim() || undefined);
  return lastGood ? [lastGood, ...ranked.filter((m) => m !== lastGood)] : ranked;
}

function statusOf(err: unknown): { code: number; text: string } {
  const e = err as { status?: number; code?: number; message?: string };
  const text = String(e?.message ?? err);
  const code = Number(e?.status ?? e?.code ?? text.match(/"code"\s*:\s*(\d{3})/)?.[1] ?? 0);
  return { code, text };
}

function friendly(err: unknown): Error {
  const { code, text } = statusOf(err);
  if (/API_KEY_INVALID|API key not valid|API key expired/i.test(text))
    return new AssistUnavailableError("Kunci AI (GEMINI_API_KEY) tidak valid atau kedaluwarsa. Buat kunci baru di Google AI Studio lalu ganti di Vercel.");
  if (code === 401 || code === 403)
    return new AssistUnavailableError("Kunci AI ditolak Google (izin/akses). Periksa GEMINI_API_KEY di Vercel.");
  if (code === 429) return new Error("Kuota AI sedang habis. Coba lagi beberapa menit lagi.");
  if (code >= 500) return new Error("Layanan AI Google sedang gangguan. Coba lagi sebentar.");
  return new Error("AI gagal menjawab. Coba lagi atau tulis manual.");
}

type Contents = string | { role: string; parts: object[] }[];

export async function generate(contents: Contents, opts: { json?: boolean } = {}): Promise<string> {
  const key = apiKey();
  if (!key)
    throw new AssistUnavailableError(
      "AI belum tersambung: admin perlu mengisi GEMINI_API_KEY di Vercel (Settings → Environment Variables), lalu redeploy.",
    );
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: key });
  let lastErr: unknown = null;
  let busyErr: unknown = null;
  failures = [];
  for (const model of (await models()).slice(0, 8)) {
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
      failures.push(`${model}: ${code || "?"}`);
      // Model pensiun / tidak dikenal / tidak tersedia untuk kunci ini: coba berikutnya.
      if (code === 404 || /not found|no longer available|is not supported|not available/i.test(text)) continue;
      console.error("[ai] gagal", model, code, text.slice(0, 300));
      // Sibuk/kuota/gangguan pada satu model: model lain sering masih bisa dipakai.
      if (code === 429 || code >= 500 || /overloaded|unavailable|RESOURCE_EXHAUSTED|deadline/i.test(text)) {
        busyErr = err;
        if (lastGood === model) lastGood = null;
        continue;
      }
      throw friendly(err);
    }
  }
  if (busyErr) throw friendly(busyErr);
  console.error("[ai] semua model gagal", statusOf(lastErr).text.slice(0, 300));
  throw new Error("Model AI tidak tersedia untuk kunci ini. Isi GEMINI_MODEL di Vercel dengan model Gemini yang aktif.");
}

/**
 * Cek kesehatan AI untuk /api/auth/health: satu permintaan sangat kecil ke
 * Gemini, hasilnya disimpan 30 menit supaya tidak membebani kuota.
 */
let health: { at: number; value: Health } | null = null;
type Health = { ok: boolean; model: string | null; error?: string; tried?: string[] };
export async function aiHealth(): Promise<Health> {
  if (!aiConfigured()) return { ok: false, model: null, error: "GEMINI_API_KEY kosong" };
  // Hasil sukses disimpan 30 menit; kegagalan hanya 1 menit agar cepat pulih.
  if (health && Date.now() - health.at < (health.value.ok ? 30 * 60_000 : 60_000)) return health.value;
  let value: Health;
  try {
    const text = await generate("Balas hanya dengan kata: OK");
    value = { ok: /ok/i.test(text), model: lastGood };
  } catch (err) {
    value = { ok: false, model: null, error: err instanceof Error ? err.message : "gagal", tried: failures.slice(0, 8) };
  }
  health = { at: Date.now(), value };
  return value;
}
