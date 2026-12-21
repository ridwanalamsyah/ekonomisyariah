/**
 * Content collection endpoints.
 *
 *   GET  /api/contents         → list contents (optional filters)
 *   POST /api/contents         → create a content draft (auth required)
 */

import { queueInstagramPost } from "@/lib/instagram/publish";
import { canWriteRubric, isStudentWriter } from "@/lib/auth/roles";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import {
  listContents,
  createContent,
  findMemberByEmail,
} from "@/lib/data/provider";

/** Posting Instagram berjalan sesudah respons (after); beri waktu cukup. */
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? undefined;
  const divisionId = url.searchParams.get("divisionId") ?? undefined;
  const search = url.searchParams.get("q") ?? undefined;
  const contents = await listContents({
    status: status ? [status as never] : undefined,
    divisionId,
    search,
  });
  return NextResponse.json({ contents });
}

export async function POST(req: NextRequest) {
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
  // Monitoring roles (pembina) are view-only — cannot submit content.
  if (member.role === "monitoring") {
    return NextResponse.json(
      { error: "Akun pembina hanya bisa melihat, tidak bisa mengirim konten." },
      { status: 403 },
    );
  }
  const body = await req.json().catch(() => ({}));
  if (!body.title || !body.rubric) {
    return NextResponse.json(
      { error: "Judul dan rubrik wajib diisi." },
      { status: 400 },
    );
  }
  // Akun mahasiswa (Penulis Buletin / Redaksi HMJ) hanya menulis rubrik
  // miliknya dan tidak bisa menerbitkan sendiri: kirimannya menunggu pemeriksaan.
  if (!canWriteRubric(member.role, String(body.rubric))) {
    return NextResponse.json(
      {
        error:
          member.role === "hmj"
            ? "Akun Redaksi HMJ hanya bisa menulis Buletin Mahasiswa dan Berita Kemahasiswaan."
            : "Akun Penulis Buletin hanya bisa menulis Buletin Mahasiswa.",
      },
      { status: 403 },
    );
  }
  const student = isStudentWriter(member.role);
  const status =
    student && ["published", "approved", "scheduled"].includes(body.status) ? "review_divisi" : (body.status ?? "draft");
  const content = await createContent({
    title: String(body.title),
    rubric: body.rubric,
    status,
    divisionId: body.divisionId ?? member.divisionId,
    authorId: member.id,
    body: body.body,
    caption: body.caption,
    hashtags: body.hashtags,
    channels: body.channels,
    mediaIds: body.mediaIds,
    scheduledFor: body.scheduledFor ?? null,
    captionStyle: body.captionStyle ?? null,
  });
  revalidatePath("/", "layout");
  revalidatePath("/prodi", "layout");
  queueInstagramPost(content);
  return NextResponse.json({ content }, { status: 201 });
}
