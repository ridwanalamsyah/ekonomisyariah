import { AppShell } from "@/components/layout/app-shell";
import { ContentEditor } from "@/components/content/content-editor";
import {
  listMedia,
  getCurrentMember,
  listRubrics,
  getBrandingConfig,
} from "@/lib/data/provider";
import Link from "next/link";
import { allowedRubrics as rubricsFor } from "@/lib/auth/roles";
import { ArrowLeft } from "lucide-react";
import { aiConfigured } from "@/lib/ai/gemini";

export const metadata = { title: "Konten Baru" };
export const dynamic = "force-dynamic";

export default async function NewContentPage() {
  const [media, member, rubrics, branding] = await Promise.all([
    listMedia(),
    getCurrentMember(),
    listRubrics(),
    getBrandingConfig(),
  ]);

  // Akun mahasiswa hanya menulis rubrik miliknya.
  const allowed = rubricsFor(member?.role);
  const allowedRubrics = allowed ? rubrics.filter((r) => allowed.includes(r.slug)) : rubrics;

  return (
    <AppShell width="wide">
      <Link href="/content" className="inline-flex items-center gap-1 text-sm text-foreground/60 hover:text-foreground">
        <ArrowLeft className="size-4" strokeWidth={1.75} /> Kembali
      </Link>
      <header className="mt-3">
        <p className="text-[13px] text-foreground/60">
          Editor
        </p>
        <h1 className="mt-1 text-[24px] font-semibold leading-tight tracking-tight sm:text-[28px]">
          Tulis konten
        </h1>
        <p className="mt-2 max-w-prose text-foreground/65">
          Tulis langsung seperti di pengolah kata (subjudul, tebal, foto di tengah tulisan), atau minta AI membuat draf dari poin-poinmu.
        </p>
      </header>
      <ContentEditor
        media={media}
        author={member}
        rubrics={allowedRubrics}
        defaultHashtags={branding.defaultHashtags}
        aiReady={aiConfigured()}
      />
    </AppShell>
  );
}
