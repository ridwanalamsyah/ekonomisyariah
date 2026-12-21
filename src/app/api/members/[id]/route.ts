/**
 *   GET    /api/members/:id
 *   PATCH  /api/members/:id   (self-edit any field except role/divisionId; admin can edit all)
 *   DELETE /api/members/:id   (admin only)
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  getMember,
  updateMember,
  deleteMember,
  findMemberByEmail,
} from "@/lib/data/provider";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.email)
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  const member = await getMember(id);
  if (!member) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ member });
}

const ALLOWED_ROLES = new Set([
  "monitoring",
  "anggota",
  "hmj",
  "pengurus",
  "ketua_divisi",
  "sekjen",
  "admin",
]);

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }
  const me = await findMemberByEmail(session.user.email);
  if (!me) {
    return NextResponse.json({ error: "Anda tidak punya akses untuk tindakan ini." }, { status: 403 });
  }
  const { id } = await params;
  const isAdmin = me.role === "admin";
  const isSelf = me.id === id;
  if (!isAdmin && !isSelf) {
    return NextResponse.json({ error: "Anda tidak punya akses untuk tindakan ini." }, { status: 403 });
  }
  const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  // Hanya kolom profil yang boleh diubah lewat sini (bukan id/email/xp, dll).
  const SELF_FIELDS = ["name", "bio", "position", "avatarEmoji", "accentHue", "avatarUrl", "angkatan", "nimSuffix"];
  const ADMIN_FIELDS = [...SELF_FIELDS, "role", "divisionId"];
  const patch: Record<string, unknown> = {};
  for (const k of isAdmin ? ADMIN_FIELDS : SELF_FIELDS) if (k in raw) patch[k] = raw[k];
  if ("name" in patch) {
    const name = String(patch.name ?? "").trim();
    if (name.length < 2 || name.length > 80)
      return NextResponse.json({ error: "Nama harus 2–80 karakter." }, { status: 400 });
    patch.name = name;
  }
  if ("bio" in patch) patch.bio = String(patch.bio ?? "").slice(0, 500);
  if ("position" in patch) patch.position = String(patch.position ?? "").trim().slice(0, 80);
  if ("angkatan" in patch) {
    const year = Number(patch.angkatan);
    if (!Number.isInteger(year) || year < 1990 || year > new Date().getFullYear() + 1)
      return NextResponse.json({ error: "Angkatan tidak valid (contoh: 2023)." }, { status: 400 });
    patch.angkatan = year;
  }
  if ("nimSuffix" in patch) {
    const nim = String(patch.nimSuffix ?? "").trim();
    if (!/^\d{0,15}$/.test(nim)) return NextResponse.json({ error: "NIM hanya boleh angka." }, { status: 400 });
    patch.nimSuffix = nim;
  }
  if ("accentHue" in patch) patch.accentHue = Math.min(360, Math.max(0, Number(patch.accentHue) || 0));
  // Validate role transitions when admin sends one.
  if (typeof patch.role === "string") {
    if (!ALLOWED_ROLES.has(patch.role)) {
      return NextResponse.json(
        { error: `Role tidak dikenal: ${patch.role}` },
        { status: 400 },
      );
    }
    if (isSelf && patch.role !== "admin") {
      return NextResponse.json(
        { error: "Admin tidak bisa menurunkan perannya sendiri." },
        { status: 400 },
      );
    }
  }
  const member = await updateMember(id, patch);
  if (!member) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ member });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }
  const me = await findMemberByEmail(session.user.email);
  if (!me || me.role !== "admin") {
    return NextResponse.json({ error: "Anda tidak punya akses untuk tindakan ini." }, { status: 403 });
  }
  const { id } = await params;
  if (id === me.id) {
    return NextResponse.json({ error: "Tidak bisa menghapus akun sendiri." }, { status: 400 });
  }
  const ok = await deleteMember(id, me.id);
  if (!ok) {
    return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
