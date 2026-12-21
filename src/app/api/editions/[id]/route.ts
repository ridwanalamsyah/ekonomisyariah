/**
 *   PATCH /api/editions/:id   ubah data edisi, kirim untuk diperiksa, atau
 *                             terbitkan semua artikelnya sekaligus (tim Humas).
 */
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireEditor } from "@/lib/instagram/auth";
import { getEdition, updateContent, updateEdition } from "@/lib/data/provider";
import { canManageEditions, canPublish } from "@/lib/auth/roles";

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const me = await requireEditor();
  if (!me) return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  if (!canManageEditions(me.role))
    return NextResponse.json({ error: "Akun ini tidak bisa mengubah edisi buletin." }, { status: 403 });
  const { id } = await params;
  const edition = await getEdition(id);
  if (!edition) return NextResponse.json({ error: "Edisi tidak ditemukan." }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const patch: Parameters<typeof updateEdition>[1] = {};
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 160);
  if (typeof body.description === "string") patch.description = body.description.trim().slice(0, 600);
  if (body.coverMediaId !== undefined) patch.coverMediaId = body.coverMediaId ? String(body.coverMediaId) : null;

  const action = body.action;
  if (action === "publish" || action === "unpublish") {
    if (!canPublish(me.role))
      return NextResponse.json({ error: "Hanya tim Humas yang bisa menerbitkan edisi." }, { status: 403 });
    const now = new Date().toISOString();
    const publish = action === "publish";
    for (const a of edition.articles)
      await updateContent(a.contentId, publish ? { status: "published", publishedAt: now } : { status: "review_divisi" });
    patch.status = publish ? "published" : "review";
    patch.publishedAt = publish ? now : null;
  } else if (action === "review") {
    for (const a of edition.articles) await updateContent(a.contentId, { status: "review_divisi" });
    patch.status = "review";
  }

  const updated = await updateEdition(id, patch);
  revalidatePath("/", "layout");
  revalidatePath("/prodi", "layout");
  return NextResponse.json({ edition: updated });
}
