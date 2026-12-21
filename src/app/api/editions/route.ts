/**
 *   GET  /api/editions   daftar edisi Buletin Mahasiswa (tim CMS)
 *   POST /api/editions   unggah satu edisi berisi banyak artikel sekaligus
 */
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireEditor } from "@/lib/instagram/auth";
import { createContent, createEdition, listEditions, updateContent } from "@/lib/data/provider";
import { canManageEditions, canPublish, BULETIN_RUBRIC } from "@/lib/auth/roles";
import { parseEditionDraft } from "@/lib/site/editions";

export const maxDuration = 60;

export async function GET() {
  const me = await requireEditor();
  if (!me) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  return NextResponse.json({ editions: await listEditions() });
}

export async function POST(req: NextRequest) {
  const me = await requireEditor();
  if (!me) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (!canManageEditions(me.role))
    return NextResponse.json({ error: "Akun ini tidak bisa mengunggah edisi buletin." }, { status: 403 });

  const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = parseEditionDraft(raw);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const draft = parsed.value;

  const existing = await listEditions();
  if (existing.some((e) => e.number === draft.number))
    return NextResponse.json({ error: `Edisi ${draft.number} sudah ada. Pakai nomor lain.` }, { status: 409 });

  // Akun mahasiswa tidak menerbitkan sendiri: edisinya menunggu pemeriksaan Humas.
  const wanted = raw.action === "publish" ? "published" : raw.action === "review" ? "review" : "draft";
  const status = wanted === "published" && !canPublish(me.role) ? "review" : wanted;
  const contentStatus = status === "published" ? "published" : status === "review" ? "review_divisi" : "draft";
  const now = new Date().toISOString();

  const articles = [];
  for (const a of draft.articles) {
    const c = await createContent({
      title: a.title,
      rubric: BULETIN_RUBRIC,
      status: contentStatus,
      divisionId: me.divisionId,
      authorId: me.id,
      body: a.body,
      caption: "",
      hashtags: "",
      channels: ["internal"],
      mediaIds: a.mediaIds?.length ? a.mediaIds : draft.coverMediaId ? [draft.coverMediaId] : [],
      scheduledFor: null,
      captionStyle: null,
    });
    if (status === "published") await updateContent(c.id, { publishedAt: now });
    articles.push({ contentId: c.id, author: a.author });
  }

  const edition = await createEdition({
    number: draft.number,
    title: draft.title,
    description: draft.description,
    coverMediaId: draft.coverMediaId,
    articles,
    createdBy: me.id,
    status,
  });
  if (status === "published") {
    revalidatePath("/", "layout");
    revalidatePath("/prodi", "layout");
  }
  return NextResponse.json({ edition }, { status: 201 });
}
