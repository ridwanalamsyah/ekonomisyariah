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
  if (code === 504 || /^timeout$/.test(text))
    return new Error("AI terlalu lama menjawab. Persingkat konteks atau coba lagi.");
  if (code === 429) return new Error("Kuota AI sedang habis. Coba lagi beberapa menit lagi.");
  if (code >= 500) return new Error("Layanan AI Google sedang gangguan. Coba lagi sebentar.");
  return new Error("AI gagal menjawab. Coba lagi atau tulis manual.");
}

type Contents = string | { role: string; parts: object[] }[];

/**
 * Gemini 2.5 "berpikir" dulu sebelum menjawab; anggaran 0 membuatnya cepat
 * untuk menulis artikel tanpa melewati batas fungsi Vercel 60 detik.
 */
export function thinkingFor(model: string): Record<string, unknown> | undefined {
  // Di produksi, pengaturan thinkingLevel membuat model 3.x menggantung;
  // 3.x dibiarkan bawaan (permintaan berlapis menangani yang lambat).
  if (/lite/i.test(model) || /latest/.test(model)) return undefined;
  const v = version(model);
  if (v >= 2.5 && v < 3) return { thinkingBudget: 0 };
  return undefined;
}

/** Batas total satu permintaan AI; di bawah maxDuration 60 detik Vercel. */
const DEADLINE_MS = 50_000;
/**
 * Permintaan berlapis: bila model pertama belum menjawab setelah sekian detik,
 * model berikutnya ikut dijalankan; jawaban tercepat dipakai, sisanya dibatalkan.
 * Ini menghindari satu model yang sedang lambat menghabiskan seluruh waktu.
 */
const HEDGE_MS = 12_000;
/** Model yang baru saja lambat/sibuk, ditaruh paling belakang selama 30 menit. */
const benched = new Map<string, number>();
function bench(model: string) {
  benched.set(model, Date.now());
  if (lastGood === model) lastGood = null;
}
function order(list: string[]): string[] {
  const now = Date.now();
  const isBenched = (m: string) => now - (benched.get(m) ?? 0) < 30 * 60_000;
  return [...list.filter((m) => !isBenched(m)), ...list.filter(isBenched)];
}

const GONE = /not found|no longer available|is not supported|not available/i;
const BUSY = /overloaded|unavailable|RESOURCE_EXHAUSTED|deadline/i;
const timeoutError = () => Object.assign(new Error("timeout"), { status: 504 });

type GenAI = InstanceType<typeof import("@google/genai").GoogleGenAI>;

async function callModel(ai: GenAI, model: string, contents: Contents, json: boolean, signal: AbortSignal) {
  const base = json ? { responseMimeType: "application/json" } : {};
  const thinking = thinkingFor(model);
  try {
    const res = await ai.models.generateContent({
      model,
      contents,
      config: { ...base, ...(thinking ? { thinkingConfig: thinking } : {}), abortSignal: signal },
    });
    return (res.text ?? "").trim();
  } catch (err) {
    // Model tidak mengenal pengaturan "thinking": ulangi tanpa itu.
    const { code, text } = statusOf(err);
    if (!thinking || code !== 400 || !/thinking/i.test(text)) throw err;
    const res = await ai.models.generateContent({ model, contents, config: { ...base, abortSignal: signal } });
    return (res.text ?? "").trim();
  }
}

export async function generate(
  contents: Contents,
  opts: { json?: boolean; hedgeMs?: number } = {},
): Promise<string> {
  const key = apiKey();
  if (!key)
    throw new AssistUnavailableError(
      "AI belum tersambung: admin perlu mengisi GEMINI_API_KEY di Vercel (Settings → Environment Variables), lalu redeploy.",
    );
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: key });
  const queue = order((await models()).slice(0, 8));
  const hedge = opts.hedgeMs ?? HEDGE_MS;
  failures = [];

  return new Promise<string>((resolve, reject) => {
    const running = new Map<string, AbortController>();
    let next = 0;
    let done = false;
    let lastErr: unknown = null;
    let busyErr: unknown = null;
    let hedgeTimer: ReturnType<typeof setTimeout> | undefined;

    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      clearTimeout(hedgeTimer);
      clearTimeout(deadline);
      for (const ctl of running.values()) ctl.abort();
      fn();
    };
    const deadline = setTimeout(() => {
      for (const m of running.keys()) {
        bench(m);
        failures.push(`${m}: lambat`);
      }
      finish(() => reject(friendly(timeoutError())));
    }, DEADLINE_MS);

    const giveUpIfIdle = () => {
      if (done || running.size > 0 || next < queue.length) return;
      if (busyErr) return finish(() => reject(friendly(busyErr)));
      console.error("[ai] semua model gagal", statusOf(lastErr).text.slice(0, 300));
      finish(() =>
        reject(new Error("Model AI tidak tersedia untuk kunci ini. Isi GEMINI_MODEL di Vercel dengan model Gemini yang aktif.")),
      );
    };

    const launch = () => {
      if (done) return;
      if (next >= queue.length) return giveUpIfIdle();
      const model = queue[next++];
      const ctl = new AbortController();
      running.set(model, ctl);
      const t0 = Date.now();
      clearTimeout(hedgeTimer);
      hedgeTimer = setTimeout(launch, hedge);
      callModel(ai, model, contents, Boolean(opts.json), ctl.signal).then(
        (text) => {
          if (done) return;
          running.delete(model);
          failures.push(`${model}: ok ${Date.now() - t0}ms`);
          // Model yang dijalankan lebih dulu tapi kalah cepat: taruh di belakang.
          for (const slow of running.keys()) {
            bench(slow);
            failures.push(`${slow}: dibatalkan (kalah cepat)`);
          }
          lastGood = model;
          finish(() => resolve(text));
        },
        (err) => {
          if (done) return;
          running.delete(model);
          lastErr = err;
          const { code, text } = statusOf(err);
          failures.push(`${model}: ${code || "?"} ${Date.now() - t0}ms`);
          if (code === 404 || GONE.test(text)) return launch();
          console.error("[ai] gagal", model, code, text.slice(0, 300));
          if (code === 429 || code >= 500 || BUSY.test(text)) {
            busyErr = err;
            bench(model);
            return launch();
          }
          finish(() => reject(friendly(err)));
        },
      );
    };
    launch();
  });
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
    const text = await generate("Balas hanya dengan kata: OK", { hedgeMs: 5_000 });
    value = { ok: /ok/i.test(text), model: lastGood, tried: failures.slice(0, 8) };
  } catch (err) {
    value = { ok: false, model: null, error: err instanceof Error ? err.message : "gagal", tried: failures.slice(0, 8) };
  }
  health = { at: Date.now(), value };
  return value;
}
