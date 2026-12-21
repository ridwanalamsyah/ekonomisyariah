/** Aturan bersama untuk edisi Buletin Mahasiswa (dipakai API dan tes). */
export type EditionArticleInput = { title: string; author: string; body: string; mediaIds?: string[] };

export type EditionDraft = {
  number: number;
  title: string;
  description: string;
  coverMediaId: string | null;
  articles: EditionArticleInput[];
};

export const MAX_EDITION_ARTICLES = 30;

/** Periksa & rapikan isian edisi; kembalikan pesan galat yang jelas bila tidak sah. */
export function parseEditionDraft(raw: unknown): { ok: true; value: EditionDraft } | { ok: false; error: string } {
  const b = (raw ?? {}) as Record<string, unknown>;
  const number = Number(b.number);
  if (!Number.isInteger(number) || number < 1 || number > 9999)
    return { ok: false, error: "Nomor edisi wajib diisi (angka, mis. 3)." };
  const title = String(b.title ?? "").trim();
  if (title.length < 3) return { ok: false, error: "Tema edisi wajib diisi." };
  const list = Array.isArray(b.articles) ? b.articles : [];
  if (!list.length) return { ok: false, error: "Tambahkan minimal satu artikel." };
  if (list.length > MAX_EDITION_ARTICLES)
    return { ok: false, error: `Maksimal ${MAX_EDITION_ARTICLES} artikel per edisi.` };
  const articles: EditionArticleInput[] = [];
  for (const [i, a] of list.entries()) {
    const x = (a ?? {}) as Record<string, unknown>;
    const t = String(x.title ?? "").trim();
    const body = String(x.body ?? "").trim();
    const author = String(x.author ?? "").trim();
    if (t.length < 3) return { ok: false, error: `Artikel ${i + 1}: judul wajib diisi.` };
    if (!author) return { ok: false, error: `Artikel ${i + 1} (“${t.slice(0, 40)}”): nama penulis wajib diisi.` };
    if (body.length < 50) return { ok: false, error: `Artikel ${i + 1} (“${t.slice(0, 40)}”): isi terlalu pendek.` };
    const mediaIds = Array.isArray(x.mediaIds) ? x.mediaIds.map(String).slice(0, 10) : [];
    articles.push({ title: t.slice(0, 200), author: author.slice(0, 120), body: body.slice(0, 60_000), mediaIds });
  }
  return {
    ok: true,
    value: {
      number,
      title: title.slice(0, 160),
      description: String(b.description ?? "").trim().slice(0, 600),
      coverMediaId: b.coverMediaId ? String(b.coverMediaId) : null,
      articles,
    },
  };
}
