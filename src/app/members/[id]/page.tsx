import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentMember, getMember, listContents, listMedia } from "@/lib/data/provider";
import { AppShell } from "@/components/layout/app-shell";
import { GlassCard } from "@/components/ui/glass-card";
import { Avatar } from "@/components/common/avatar";
import { Pill } from "@/components/common/pill";
import { ContentCard } from "@/components/content/content-card";
import { Mail, Calendar as CalIcon, Pencil } from "lucide-react";
import { formatLongDate } from "@/lib/format/dates";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const member = await getMember(id);
  if (!member) return {};
  return {
    title: member.name,
    description: `${member.position} · ${member.bio ?? "Anggota Humas Eksyar."}`,
  };
}

export default async function MemberDetailPage({ params }: PageProps) {
  const { id } = await params;
  const member = await getMember(id);
  if (!member) notFound();

  const [allContents, allMedia, me] = await Promise.all([
    listContents({ authorId: id }),
    listMedia(),
    getCurrentMember().catch(() => null),
  ]);
  const isMe = me?.id === member.id;
  const mediaById = new Map(allMedia.map((m) => [m.id, m]));

  return (
    <AppShell width="wide">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <aside className="space-y-4">
          <GlassCard variant="thick" className="p-6 text-center">
            <div className="mx-auto inline-block">
              <Avatar member={member} size={96} />
            </div>
            <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight">
              {member.name}
            </h1>
            <p className="mt-1 text-[13px] text-foreground/65">
              {member.position}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              {member.angkatan ? <Pill>Angkatan {member.angkatan}</Pill> : null}
              {member.nimSuffix ? <Pill>NIM {member.nimSuffix}</Pill> : null}
            </div>
            {isMe && (
              <Link
                href="/profile/edit"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full border border-foreground/15 px-4 text-[14px] font-medium hover:bg-foreground/[0.04]"
              >
                <Pencil className="size-3.5" strokeWidth={1.75} /> Edit profil
              </Link>
            )}
            {member.bio && (
              <p className="mt-4 text-[13px] leading-relaxed text-foreground/75">
                {member.bio}
              </p>
            )}
            <div className="mt-5 space-y-1.5 text-left text-[13px] text-foreground/65">
              <p className="flex items-center gap-2">
                <Mail className="size-3.5" strokeWidth={1.75} />
                {member.email}
              </p>
              <p className="flex items-center gap-2">
                <CalIcon className="size-3.5" strokeWidth={1.75} />
                Bergabung {formatLongDate(member.joinedAt)}
              </p>
            </div>
          </GlassCard>

          <GlassCard className="p-5 text-center">
            <p className="text-[13px] text-foreground/60">Konten terbit</p>
            <p className="mt-1 text-[22px] font-semibold tabular-nums">
              {allContents.filter((c) => c.status === "published").length}
            </p>
          </GlassCard>
        </aside>

        <section className="space-y-6">

          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Konten kontribusi
            </h2>
            <p className="mt-1 text-[13px] text-foreground/65">
              Semua konten yang ditulis atau dijadwalkan anggota ini.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {allContents.slice(0, 6).map((c) => {
                const author = member;
                const cover = c.mediaIds[0] ? (mediaById.get(c.mediaIds[0]) ?? null) : null;
                return (
                  <ContentCard
                    key={c.id}
                    content={c}
                    author={author}
                    cover={cover}
                  />
                );
              })}
              {allContents.length === 0 && (
                <p className="col-span-2 rounded-xl border border-dashed border-foreground/15 p-6 text-center text-[13px] text-foreground/60">
                  Belum ada konten dari anggota ini.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
