"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Tombol terbitkan / tarik kembali satu edisi (semua artikelnya sekaligus). */
export function EditionActions({ id, number, status }: { id: string; number: number; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const publish = status !== "published";
  return (
    <Button
      size="sm"
      variant={publish ? "primary" : "ghost"}
      disabled={pending}
      className="gap-1.5"
      onClick={() => {
        if (!publish && !confirm(`Tarik Edisi ${number} dari website?`)) return;
        start(async () => {
          const res = await fetch(`/api/editions/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: publish ? "publish" : "unpublish" }),
          });
          const j = await res.json().catch(() => ({}));
          if (!res.ok) return void toast.error(j.error ?? "Gagal memperbarui edisi.");
          toast.success(publish ? `Edisi ${number} terbit.` : `Edisi ${number} ditarik dari website.`);
          router.refresh();
        });
      }}
    >
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      {publish ? "Terbitkan edisi" : "Tarik dari website"}
    </Button>
  );
}
