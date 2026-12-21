import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { EditionUploader } from "@/components/content/edition-uploader";
import { getCurrentMember, listEditions } from "@/lib/data/provider";
import { canManageEditions, canPublish } from "@/lib/auth/roles";

export const metadata: Metadata = { title: "Unggah edisi buletin" };
export const dynamic = "force-dynamic";

export default async function NewEditionPage() {
  const me = await getCurrentMember();
  if (!me || !canManageEditions(me.role)) redirect("/content");
  const editions = await listEditions();
  const nextNumber = editions.reduce((max, e) => Math.max(max, e.number), 0) + 1;
  return (
    <AppShell width="wide">
      <Link href="/content/edisi" className="inline-flex items-center gap-1 text-sm text-foreground/60 hover:text-foreground">
        <ArrowLeft className="size-4" strokeWidth={1.75} /> Edisi buletin
      </Link>
      <header className="mt-3">
        <h1 className="text-[24px] font-semibold leading-tight tracking-tight sm:text-[28px]">Unggah edisi buletin</h1>
        <p className="mt-2 max-w-prose text-foreground/65">
          Pilih semua file Word artikel sekaligus. Periksa judul dan nama penulis, lalu terbitkan dalam satu kali klik.
        </p>
      </header>
      <EditionUploader nextNumber={nextNumber} canPublish={canPublish(me.role)} />
    </AppShell>
  );
}
