import Link from "next/link";
import { BookOpen } from "lucide-react";
import { getCurrentMember, listContents, listMedia, listMembers } from "@/lib/data/provider";
import { canManageEditions } from "@/lib/auth/roles";
import { AppShell } from "@/components/layout/app-shell";
import { ContentBoard } from "@/components/content/content-board";

export const metadata = { title: "Artikel & Berita" };
export const dynamic = "force-dynamic";

export default async function ContentPage() {
  const [contents, members, media, me] = await Promise.all([
    listContents(),
    listMembers(),
    listMedia(),
    getCurrentMember().catch(() => null),
  ]);
  return (
    <AppShell width="wide">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] text-foreground/60">
            Publikasi &amp; Artikel
          </p>
          <h1 className="mt-1 text-[24px] font-semibold leading-tight tracking-tight sm:text-[28px]">
            Artikel &amp; Berita
          </h1>
          <p className="mt-1 max-w-prose text-foreground/65 text-[14px]">
            Kelola draf tulisan, tinjauan redaksi, dan artikel yang tayang di website prodi.
          </p>
        </div>
        {me && canManageEditions(me.role) && (
          <Link
            href="/content/edisi"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-foreground/15 px-4 text-[14px] font-medium hover:bg-foreground/[0.04]"
          >
            <BookOpen className="size-4" strokeWidth={1.75} /> Edisi buletin
          </Link>
        )}
      </header>
      <ContentBoard contents={contents} members={members} media={media} />
    </AppShell>
  );
}
