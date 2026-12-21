import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentMember } from "@/lib/data/provider";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata = { title: "Edit Profil" };

export default async function ProfileEditPage() {
  const member = await getCurrentMember();
  if (!member) {
    redirect("/login");
  }
  return (
    <AppShell>
      <Link
        href={`/members/${member.id}`}
        className="inline-flex items-center gap-1 text-sm text-foreground/60 hover:text-foreground"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} /> Profil saya
      </Link>
      <header className="mt-3">
        <p className="text-[13px] text-foreground/60">
          Profil
        </p>
        <h1 className="mt-1 text-[24px] font-semibold leading-tight tracking-tight sm:text-[28px]">
          Edit profil
        </h1>
        <p className="mt-2 max-w-prose text-[13px] text-foreground/65">
          Foto, nama, jabatan, angkatan, NIM, dan bio.
        </p>
      </header>
      <ProfileEditor member={member} />
    </AppShell>
  );
}
