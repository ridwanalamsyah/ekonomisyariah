/**
 * Single content endpoints.
 *
 *   GET    /api/contents/:id
 *   PATCH  /api/contents/:id   (auth required)
 *   DELETE /api/contents/:id   (auth required)
 */

import { queueInstagramPost } from "@/lib/instagram/publish";
import { SITE_URL } from "@/lib/site/url";
import { canWriteRubric, isStudentWriter } from "@/lib/auth/roles";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import {
  getContent,
  updateContent,
  deleteContent,
  findMemberByEmail,
  createCaptionVersion,
  listMembers,
} from "@/lib/data/provider";
import { sendEmail, htmlEmail } from "@/lib/email/send";

/** Posting Instagram berjalan sesudah respons (after); beri waktu cukup. */
export const maxDuration = 60;

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const content = await getContent(id);
  if (!content) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ content });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }
  const member = await findMemberByEmail(session.user.email);
  if (!member) {
    return NextResponse.json(
      { error: "Akun Google ini belum terdaftar sebagai anggota. Hubungi admin." },
      { status: 403 },
    );
  }
  // Monitoring roles (pembina) are view-only — cannot edit content.
  if (member.role === "monitoring") {
    return NextResponse.json(
      { error: "Akun pembina hanya bisa melihat, tidak bisa mengubah konten." },
      { status: 403 },
    );
  }
  const { id } = await params;
  const prev = await getContent(id);
  if (!prev) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  const patch = await req.json().catch(() => ({}));
  // Akun HMJ hanya mengubah tulisannya sendiri, tetap di rubrik Buletin HMJ,
  // dan tidak bisa menerbitkan sendiri.
  if (isStudentWriter(member.role)) {
    // Redaksi HMJ boleh merapikan tulisan buletin/kemahasiswaan milik siapa pun
    // (mis. hasil unggah edisi); Penulis Buletin hanya tulisannya sendiri.
    const own = prev.authorId === member.id;
    if (!own && !(member.role === "hmj" && canWriteRubric("hmj", prev.rubric))) {
      return NextResponse.json(
        { error: "Akun mahasiswa hanya bisa mengubah tulisannya sendiri." },
        { status: 403 },
      );
    }
    if (patch.rubric !== undefined && !canWriteRubric(member.role, String(patch.rubric))) delete patch.rubric;
    if (patch.status === "published" || patch.status === "approved" || patch.status === "scheduled")
      patch.status = "review_divisi";
  }
  const content = await updateContent(id, patch);
  if (!content) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  // If caption changed, snapshot the previous one for rollback.
  if (
    patch.caption !== undefined &&
    prev.caption !== content.caption
  ) {
    await createCaptionVersion({
      contentId: id,
      caption: prev.caption,
      hashtags: prev.hashtags,
      captionStyle: prev.captionStyle ?? null,
      source: "manual",
      note: `Edit by ${member.name}`,
      authorId: member.id,
    });
  }
  // Email approval notification when status transitions into a review stage.
  if (
    patch.status !== undefined &&
    prev.status !== content.status &&
    (content.status === "review_divisi" || content.status === "review_sekjen")
  ) {
    notifyApprovers(content, member.name).catch((err) => {
      console.warn("[approval-email] notify failed", err);
    });
  }
  revalidatePath("/", "layout");
  revalidatePath("/prodi", "layout");
  if (prev.status !== "published") queueInstagramPost(content);
  return NextResponse.json({ content });
}

async function notifyApprovers(
  content: NonNullable<Awaited<ReturnType<typeof getContent>>>,
  triggeredBy: string,
): Promise<void> {
  const targetRole =
    content.status === "review_divisi" ? "ketua_divisi" : "admin";
  const all = await listMembers();
  const recipients = all
    .filter((m) => m.role === targetRole && m.email)
    .map((m) => m.email);
  if (recipients.length === 0) return;

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    SITE_URL;
  const reviewUrl = `${appUrl.replace(/\/$/, "")}/approval`;
  const stageLabel =
    targetRole === "ketua_divisi" ? "Review Koordinator" : "Review Admin";

  await sendEmail({
    to: recipients,
    subject: `[Humas Eksyar] ${stageLabel}: ${content.title}`,
    text: `Konten baru menunggu persetujuan Anda.\n\nJudul: ${content.title}\nDikirim oleh: ${triggeredBy}\n\nBuka: ${reviewUrl}`,
    html: htmlEmail({
      preheader: `${stageLabel} diperlukan untuk ${content.title}`,
      heading: `${stageLabel} diperlukan`,
      body: `<p><strong>${escapeHtml(content.title)}</strong></p>
<p>Dikirim oleh ${escapeHtml(triggeredBy)} dan menunggu persetujuan Anda.</p>`,
      ctaLabel: "Buka antrian review",
      ctaHref: reviewUrl,
      footer: "Email otomatis · Humas Program Studi Ekonomi Syariah",
    }),
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }
  const member = await findMemberByEmail(session.user.email);
  if (!member) {
    return NextResponse.json(
      { error: "Akun Google ini belum terdaftar sebagai anggota. Hubungi admin." },
      { status: 403 },
    );
  }
  // Only admin or coordinator can delete.
  if (member.role !== "admin" && member.role !== "ketua_divisi") {
    return NextResponse.json({ error: "Anda tidak punya akses untuk tindakan ini." }, { status: 403 });
  }
  const { id } = await params;
  const ok = await deleteContent(id);
  if (!ok) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  revalidatePath("/", "layout");
  revalidatePath("/prodi", "layout");
  return NextResponse.json({ ok: true });
}
