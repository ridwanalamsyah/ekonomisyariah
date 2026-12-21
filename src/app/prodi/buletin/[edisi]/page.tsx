import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CoverFallback } from "@/components/site/news-card";
import { contentExcerpt, coverFor, estimateReadingTime, getMediaMap } from "@/lib/site/content";
import { cleanBuletinTitle, publishedEditions } from "@/lib/site/buletin";
import { formatLongDate } from "@/lib/format/dates";

export const revalidate = 300;

type Props = { params: Promise<{ edisi: string }> };

async function find(slug: string) {
  return (await publishedEditions()).find((e) => e.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await find((await params).edisi);
  if (!e) return { title: "Edisi tidak ditemukan" };
  return {
    title: `Buletin Mahasiswa Edisi ${e.number}: ${e.title}`,
    description: e.description || `${e.items.length} artikel mahasiswa Ekonomi Syariah UIN SGD tentang ${e.title}.`,
  };
}

export default async function EdisiPage({ params }: Props) {
  const [edition, media] = await Promise.all([find((await params).edisi), getMediaMap()]);
  if (!edition) notFound();
  const cover = edition.coverMediaId ? media.get(edition.coverMediaId) : null;

  return (
    <div className="bg-mist px-4 pb-24 pt-10 sm:px-6 sm:pb-28 sm:pt-14">
      <div className="mx-auto max-w-[1060px]">
        <Link href="/prodi/buletin" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-accent hover:underline">
          <ArrowLeft className="size-4" /> Semua edisi
        </Link>

        <header className="mt-6 grid items-end gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[24px] bg-canvas shadow-sm">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.url} alt={cover.alt} className="absolute inset-0 size-full object-cover" />
            ) : (
              <CoverFallback />
            )}
          </div>
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-accent">
              Buletin Mahasiswa · Edisi {edition.number}
            </p>
            <h1 className="mt-2 text-[clamp(2rem,1.5rem+2.4vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-label">
              {edition.title}
            </h1>
            {edition.description && (
              <p className="mt-4 text-[18px] leading-relaxed text-label-2">{edition.description}</p>
            )}
            <p className="mt-4 text-[15px] text-label-3">
              {edition.items.length} artikel
              {edition.publishedAt ? ` · terbit ${formatLongDate(edition.publishedAt)}` : ""}
            </p>
          </div>
        </header>

        <ol className="mt-14 space-y-5">
          {edition.items.map(({ item, author }, i) => {
            const img = coverFor(item, media);
            return (
              <li key={item.id}>
                <Link
                  href={`/prodi/berita/${item.slug}`}
                  className="group grid gap-5 rounded-[20px] bg-canvas p-5 transition-shadow hover:shadow-md sm:grid-cols-[200px_minmax(0,1fr)] sm:p-6"
                >
                  <div className="relative isolate aspect-[16/10] overflow-hidden rounded-2xl bg-mist">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.url} alt={img.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
                    ) : (
                      <CoverFallback />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-accent">
                      Artikel {i + 1} · {estimateReadingTime(item.body)}
                    </p>
                    <h2 className="mt-1.5 text-[22px] font-bold leading-snug text-label group-hover:text-accent sm:text-[24px]">
                      {cleanBuletinTitle(item.title)}
                    </h2>
                    <p className="mt-1 text-[16px] font-medium text-label-2">{author}</p>
                    <p className="mt-2 line-clamp-3 text-[16px] leading-relaxed text-label-3">{contentExcerpt(item, 220)}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
