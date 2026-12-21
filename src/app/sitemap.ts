import type { MetadataRoute } from "next";
import { getSite } from "@/lib/site/get-site";
import { kegiatanHref } from "@/lib/site/kegiatan";
import { listPublishedNews } from "@/lib/site/content";
import { publishedEditions } from "@/lib/site/buletin";
import { SITE_URL } from "@/lib/site/url";

export const revalidate = 3600;

const PAGES = [
  "", "/prodi/profil", "/prodi/pimpinan", "/prodi/dosen", "/prodi/akademik", "/prodi/kalender", "/prodi/penelitian",
  "/prodi/mutu", "/prodi/skripsi", "/prodi/layanan", "/prodi/kemahasiswaan", "/prodi/beasiswa", "/prodi/lomba",
  "/prodi/mahasiswa-baru", "/prodi/alumni", "/prodi/karier", "/prodi/berita", "/prodi/buletin", "/prodi/galeri", "/prodi/kontak",
  "/prodi/fasilitas", "/prodi/mitra", "/prodi/kamus",
];

/** Peta situs untuk mesin pencari: halaman utama + setiap berita yang terbit. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, site] = await Promise.all([listPublishedNews().catch(() => []), getSite()]);
  const editions = await publishedEditions(news).catch(() => []);
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p || "/"}`, changeFrequency: "weekly" as const, priority: p ? 0.7 : 1 })),
    ...news.map((n) => ({
      url: `${SITE_URL}/prodi/berita/${n.slug}`,
      lastModified: n.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...editions.map((e) => ({
      url: `${SITE_URL}/prodi/buletin/${e.slug}`,
      lastModified: e.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...site.kegiatan.map((k) => ({
      url: `${SITE_URL}${kegiatanHref(k)}`,
      lastModified: k.date,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
