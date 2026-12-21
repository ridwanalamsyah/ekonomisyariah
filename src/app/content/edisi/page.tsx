import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { EditionActions } from "@/components/content/edition-actions";
import { getCurrentMember, listContents, listEditions } from "@/lib/data/provider";
import { canManageEditions, canPublish } from "@/lib/auth/roles";
import { formatLongDate } from "@/lib/format/dates";

export const metadata: Metadata = { title: "Edisi Buletin" };
export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; cls: string }> = {
  draft: { label: "Draf", cls: "bg-foreground/[0.06] text-foreground/70" },
  review: { label: "Menunggu diperiksa", cls: "bg-amber-100 text-amber-800" },
  published: { label: "Terbit", cls: "bg-emerald-100 text-emerald-800" },
};

export default async function EditionsPage() {
  const me = await getCurrentMember();
  if (!me || !canManageEditions(me.role)) redirect("/content");
  const [editions, contents] = await Promise.all([listEditions(), listContents()]);
  const titles = new Map(contents.map((c) => [c.id, c.title]));

  return (
    <AppShell>
      <Link href="/content" className="inline-flex items-center gap-1 text-sm text-foreground/60 hover:text-foreground">
        <ArrowLeft className="size-4" strokeWidth={1.75} /> Konten
      </Link>
      <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-tight sm:text-[28px]">Edisi Buletin Mahasiswa</h1>
          <p className="mt-2 max-w-prose text-foreground/65">
            Satu edisi berisi banyak artikel yang diunggah dan terbit bersama.
          </p>
        </div>
        <Button asChild className="gap-1.5">
          <Link href="/content/edisi/baru">
            <Plus className="size-4" /> Unggah edisi baru
          </Link>
        </Button>
      </header>

      {editions.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-foreground/15 p-8 text-center text-foreground/60">
          Belum ada edisi. Tekan <strong>Unggah edisi baru</strong> lalu pilih file Word artikel-artikelnya sekaligus.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {editions.map((e) => {
            const st = STATUS[e.status] ?? STATUS.draft;
            return (
              <li key={e.id} className="rounded-2xl border border-foreground/10 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-foreground/60">
                      Edisi {e.number} · {e.articles.length} artikel
                      {e.publishedAt ? ` · terbit ${formatLongDate(e.publishedAt)}` : ""}
                    </p>
                    <h2 className="mt-0.5 text-[18px] font-semibold leading-snug">{e.title}</h2>
                    <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium ${st.cls}`}>{st.label}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {e.status === "published" && (
                      <Link
                        href={`/prodi/buletin/${e.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[14px] font-medium text-brand-700 hover:underline"
                      >
                        Lihat di website <ExternalLink className="size-3.5" />
                      </Link>
                    )}
                    {canPublish(me.role) && <EditionActions id={e.id} number={e.number} status={e.status} />}
                  </div>
                </div>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-[14px] text-foreground/80">
                  {e.articles.map((a) => (
                    <li key={a.contentId}>
                      <Link href={`/content/${a.contentId}`} className="hover:underline">
                        {titles.get(a.contentId) ?? "(artikel dihapus)"}
                      </Link>
                      <span className="text-foreground/55"> — {a.author}</span>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
