import type { Metadata } from "next";
import Link from "next/link";
import { NewsCard, CoverFallback } from "@/components/site/news-card";
import { Reveal } from "@/components/site/reveal";
import { coverFor, getMediaMap, listPublishedNews } from "@/lib/site/content";
import { looseBuletin, publishedEditions } from "@/lib/site/buletin";
import { formatLongDate } from "@/lib/format/dates";

export const metadata: Metadata = {
  title: "Buletin Mahasiswa",
  description:
    "Buletin Mahasiswa Ekonomi Syariah UIN Sunan Gunung Djati Bandung: opini dan analisis ekonomi syariah karya mahasiswa, terbit per edisi.",
};

export const revalidate = 300;

export default async function BuletinPage() {
  const [news, media] = await Promise.all([listPublishedNews(), getMediaMap()]);
  const editions = await publishedEditions(news);
  const loose = looseBuletin(news, editions);

  return (
    <div className="bg-mist px-4 pb-24 pt-12 sm:px-6 sm:pb-28 sm:pt-16">
      <div className="mx-auto max-w-[1160px]">
        <p className="text-[14px] font-semibold uppercase tracking-wide text-accent">Karya mahasiswa</p>
        <h1 className="mt-2 text-[clamp(2.25rem,1.6rem+2.6vw,4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-label">
          Buletin Mahasiswa
        </h1>
        <p className="mt-3 max-w-[62ch] text-[18px] leading-relaxed text-label-2">
          Opini dan analisis ekonomi syariah yang ditulis mahasiswa Ekonomi Syariah UIN SGD bersama HMJ, terbit per edisi.
        </p>

        {editions.length > 0 ? (
          <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {editions.map((e, i) => {
              const cover = e.coverMediaId ? media.get(e.coverMediaId) : null;
              return (
                <li key={e.id}>
                  <Reveal delay={(i % 3) * 0.05}>
                    <Link href={`/prodi/buletin/${e.slug}`} className="group block">
                      <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[24px] bg-canvas shadow-sm">
                        {cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cover.url}
                            alt={cover.alt}
                            loading="lazy"
                            className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <CoverFallback />
                        )}
                        <span className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 text-[14px] font-semibold text-white">
                          Edisi {e.number}
                        </span>
                      </div>
                      <p className="mt-4 text-[14px] text-label-3">
                        {e.items.length} artikel{e.publishedAt ? ` · ${formatLongDate(e.publishedAt)}` : ""}
                      </p>
                      <h2 className="mt-1 text-[22px] font-bold leading-snug text-label group-hover:text-accent">{e.title}</h2>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-12 rounded-[20px] bg-canvas p-8 text-center text-[16px] text-label-2">
            Edisi pertama sedang disiapkan redaksi HMJ.
          </p>
        )}

        {loose.length > 0 && (
          <>
            <h2 className="mt-24 text-[28px] font-bold tracking-[-0.02em] text-label">Tulisan lepas</h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {loose.map((n, i) => (
                <Reveal key={n.id} delay={(i % 3) * 0.05}>
                  <NewsCard item={n} cover={coverFor(n, media)} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
