import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { ContentItem, MediaAsset } from "@/lib/data/types";
import { contentExcerpt, coverFor } from "@/lib/site/content";
import { cleanBuletinTitle, type EditionWithArticles } from "@/lib/site/buletin";
import { formatLongDate } from "@/lib/format/dates";
import { CoverFallback, NewsCard } from "./news-card";

/**
 * Bagian Buletin Mahasiswa di beranda: edisi terbaru tampil besar (sampul,
 * tema, daftar artikel & penulis). Bila belum ada edisi, tampil tiga artikel
 * buletin terbaru dalam kartu besar.
 */
export function BuletinShowcase({
  edition,
  loose,
  media,
}: {
  edition: EditionWithArticles | null;
  loose: ContentItem[];
  media: Map<string, MediaAsset>;
}) {
  if (!edition && loose.length === 0) return null;
  const cover = edition?.coverMediaId ? media.get(edition.coverMediaId) ?? null : null;

  return (
    <section
      id="buletin"
      aria-labelledby="buletin-title"
      className="border-t border-hairline/80 bg-accent/[0.05] px-4 py-12 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[14px] font-semibold uppercase tracking-wide text-accent">
              <BookOpen className="size-4" /> Karya mahasiswa
            </p>
            <h2
              id="buletin-title"
              className="mt-2 text-[clamp(2rem,1.5rem+2vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.025em] text-label"
            >
              Buletin Mahasiswa
            </h2>
            <p className="mt-3 max-w-[560px] text-[17px] leading-relaxed text-label-2">
              Opini dan analisis ekonomi syariah yang ditulis mahasiswa, terbit per edisi bersama HMJ Ekonomi Syariah.
            </p>
          </div>
          <Link
            href="/prodi/buletin"
            className="inline-flex items-center gap-1.5 text-[16px] font-semibold text-accent hover:underline"
          >
            Semua edisi <ArrowRight className="size-4" />
          </Link>
        </div>

        {edition ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-12">
            <Link href={`/prodi/buletin/${edition.slug}`} className="group block">
              <div className="relative isolate aspect-[4/3] overflow-hidden rounded-[24px] bg-mist shadow-sm sm:aspect-[4/5]">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cover.url}
                    alt={cover.alt}
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <CoverFallback />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-24 text-white">
                  <p className="text-[15px] font-semibold uppercase tracking-wide text-white/90">
                    Edisi {edition.number}
                    {edition.publishedAt ? ` · ${formatLongDate(edition.publishedAt)}` : ""}
                  </p>
                  <p className="mt-1 text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-bold leading-tight">{edition.title}</p>
                </div>
              </div>
            </Link>

            <div className="flex min-w-0 flex-col">
              {edition.description && (
                <p className="text-[18px] leading-relaxed text-label-2">{edition.description}</p>
              )}
              <ol className="mt-2 divide-y divide-hairline">
                {edition.items.slice(0, 5).map(({ item, author }, i) => (
                  <li key={item.id}>
                    <Link href={`/prodi/berita/${item.slug}`} className="group flex gap-4 py-5">
                      <span className="w-8 shrink-0 text-[24px] font-bold leading-none text-accent/70 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[20px] font-bold leading-snug text-label group-hover:text-accent sm:text-[22px]">
                          {cleanBuletinTitle(item.title)}
                        </span>
                        <span className="mt-1 block text-[15px] font-medium text-label-2">{author}</span>
                        <span className="mt-1.5 line-clamp-2 block text-[15px] leading-relaxed text-label-3">
                          {contentExcerpt(item, 160)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
              <Link
                href={`/prodi/buletin/${edition.slug}`}
                className="mt-4 inline-flex h-12 items-center justify-center gap-2 self-start rounded-full bg-accent px-6 text-[16px] font-semibold text-white hover:bg-accent-strong"
              >
                Baca Edisi {edition.number} ({edition.items.length} artikel) <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {loose.slice(0, 3).map((n) => (
              <NewsCard key={n.id} item={n} cover={coverFor(n, media)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
