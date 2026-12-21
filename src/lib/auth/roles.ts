/**
 * Hak akses per peran untuk konten. Satu tempat agar API, editor, dan menu
 * selalu sejalan.
 *
 * - "anggota" (Penulis Buletin): hanya Buletin Mahasiswa.
 * - "hmj" (Redaksi HMJ): Buletin Mahasiswa (termasuk unggah per edisi) dan
 *   Berita Kemahasiswaan.
 * Keduanya tidak menerbitkan sendiri: kiriman menunggu pemeriksaan Humas.
 */
import type { Role } from "@/lib/data/types";

export const BULETIN_RUBRIC = "buletin_hmj";
export const KEMAHASISWAAN_RUBRIC = "kemahasiswaan";

/** Peran mahasiswa yang menulis dengan batasan (tanpa menerbitkan sendiri). */
export function isStudentWriter(role: Role | string | undefined): boolean {
  return role === "anggota" || role === "hmj";
}

/** Rubrik yang boleh ditulis; null = semua rubrik. */
export function allowedRubrics(role: Role | string | undefined): string[] | null {
  if (role === "anggota") return [BULETIN_RUBRIC];
  if (role === "hmj") return [BULETIN_RUBRIC, KEMAHASISWAAN_RUBRIC];
  return null;
}

export function canWriteRubric(role: Role | string | undefined, rubric: string): boolean {
  const allowed = allowedRubrics(role);
  return !allowed || allowed.includes(rubric);
}

/** Boleh menerbitkan langsung ke website. */
export function canPublish(role: Role | string | undefined): boolean {
  return !isStudentWriter(role) && role !== "monitoring" && role !== "pending";
}

/** Boleh membuat/mengunggah edisi buletin. */
export function canManageEditions(role: Role | string | undefined): boolean {
  return role !== "monitoring" && role !== "pending" && role !== "anggota" && Boolean(role);
}
