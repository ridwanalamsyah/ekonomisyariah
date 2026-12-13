/**
 * Salinan lokal foto arsip dari uinsgd.ac.id (dikompres, maks. 1600px).
 * Website tidak lagi bergantung pada server kampus: halaman tetap cepat dan
 * gambar tetap tampil walau situs sumber lambat, berubah, atau memblokir.
 * Berlaku juga untuk URL lama yang sudah tersimpan di database.
 */
const ARCHIVE: Record<string, string> = {
  "uinsgd.ac.id/wp-content/uploads/2022/01/IMG-20220705-WA0001.jpg": "/prodi/arsip/img-20220705-wa0001.jpg",
  "uinsgd.ac.id/wp-content/uploads/2023/06/kontingen-uin-sgd-juara1b.jpg": "/prodi/arsip/kontingen-uin-sgd-juara1b.jpg",
  "uinsgd.ac.id/wp-content/uploads/2023/10/IMG-20231010-WA0009.jpg": "/prodi/arsip/img-20231010-wa0009.jpg",
  "uinsgd.ac.id/wp-content/uploads/2023/10/IMG_20231024_114554.jpg": "/prodi/arsip/img-20231024-114554.jpg",
  "uinsgd.ac.id/wp-content/uploads/2023/12/IMG-20231212-WA0017.jpg": "/prodi/arsip/img-20231212-wa0017.jpg",
  "uinsgd.ac.id/wp-content/uploads/2025/04/AL-ESUINSGD.jpg": "/prodi/arsip/al-esuinsgd.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG-20260416-WA0022.jpg": "/prodi/arsip/img-20260416-wa0022.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG-20260416-WA0025-scaled.jpg": "/prodi/arsip/img-20260416-wa0025-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG-20260416-WA0027.jpg": "/prodi/arsip/img-20260416-wa0027.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_202659-scaled.jpg": "/prodi/arsip/img-20260416-202659-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_202807-scaled.jpg": "/prodi/arsip/img-20260416-202807-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_203451.jpg": "/prodi/arsip/img-20260416-203451.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/04/IMG_20260416_203512.jpg": "/prodi/arsip/img-20260416-203512.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/05/IMG-20260521-WA0068.jpg": "/prodi/arsip/img-20260521-wa0068.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260603-WA0014-scaled.jpg": "/prodi/arsip/img-20260603-wa0014-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260608-WA0010.jpg": "/prodi/arsip/img-20260608-wa0010.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260611-WA00111-scaled.jpg": "/prodi/arsip/img-20260611-wa00111-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260611-WA00131-scaled.jpg": "/prodi/arsip/img-20260611-wa00131-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/IMG-20260624-WA0016.jpg": "/prodi/arsip/img-20260624-wa0016.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/IMG_20260611_152453.jpg": "/prodi/arsip/img-20260611-152453.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/eksyar.jpeg": "/prodi/arsip/eksyar.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/06/eksyar1.jpeg": "/prodi/arsip/eksyar1.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/08/IMG-20260805-WA0020.jpg": "/prodi/arsip/img-20260805-wa0020.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/08/IMG-20260805-WA0022.jpg": "/prodi/arsip/img-20260805-wa0022.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/09/IMG-20260925-WA0004.jpg": "/prodi/arsip/img-20260925-wa0004.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/10/IMG-20261006-WA0030-scaled.jpg": "/prodi/arsip/img-20261006-wa0030-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/11/IMG-20261120-WA0037-scaled.jpg": "/prodi/arsip/img-20261120-wa0037-scaled.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/11/IMG-20261121-WA00101.jpg": "/prodi/arsip/img-20261121-wa00101.jpg",
  "uinsgd.ac.id/wp-content/uploads/2026/11/IMG-20261122-WA0008.jpg": "/prodi/arsip/img-20261122-wa0008.jpg",
};

/** URL gambar arsip kampus → salinan lokal; URL lain dikembalikan apa adanya. */
export function localizeImage(url: string): string {
  const key = url.replace(/^https?:\/\//, "").replace(/^www\./, "").split("?")[0];
  return ARCHIVE[key] ?? url;
}

/** Terapkan `localizeImage` ke semua string di dalam objek/array (salinan baru). */
export function localizeImagesDeep<T>(value: T): T {
  if (typeof value === "string") return localizeImage(value) as T;
  if (Array.isArray(value)) return value.map(localizeImagesDeep) as T;
  if (!value || typeof value !== "object") return value;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) out[k] = localizeImagesDeep(v);
  return out as T;
}
