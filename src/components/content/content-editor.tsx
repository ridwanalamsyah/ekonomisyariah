"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Check, ChevronDown, ImagePlus, Images, Loader2, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ContentChannel, ContentRubric, MediaAsset, Member, Rubric } from "@/lib/data/types";
import { HASHTAG_BLOCK } from "@/lib/fixtures/contents";
import { allowedRubrics, canPublish as canPublishRole, isStudentWriter } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import { uploadPhoto } from "@/lib/client/media-upload";
import { RichEditor } from "./rich-editor";

interface Props {
  media: MediaAsset[];
  author: Member;
  rubrics: Rubric[];
  defaultHashtags?: string;
  /** GEMINI_API_KEY terpasang di server. */
  aiReady?: boolean;
}

type Kind = "kegiatan" | "buletin" | "kemahasiswaan" | "pengumuman";

const KINDS: { value: Kind; label: string; hint: string; placeholder: string }[] = [
  {
    value: "kegiatan",
    label: "Berita kegiatan",
    hint: "Liputan acara oleh tim Humas.",
    placeholder:
      "Contoh: Seminar Literasi Wakaf Produktif, Kamis 12 Desember 2026, Aula FEBI. Narasumber Dr. ... dari BWI. Diikuti 120 mahasiswa. Poin penting: ...",
  },
  {
    value: "buletin",
    label: "Buletin Mahasiswa",
    hint: "Artikel opini/analisis ekonomi syariah karya mahasiswa.",
    placeholder:
      "Topik, gagasan utama, dan poin argumen. Contoh: Peran sukuk hijau untuk transisi energi. Poin: 1) ... 2) ... Sumber yang dipakai: ...",
  },
  {
    value: "kemahasiswaan",
    label: "Berita Kemahasiswaan",
    hint: "Kegiatan, prestasi, dan program HMJ/mahasiswa.",
    placeholder:
      "Contoh: HMJ Ekonomi Syariah menggelar Sharia Business Camp, Sabtu 14 Desember 2026 di Aula FEBI. Diikuti 80 mahasiswa. Juara 1 business plan: ...",
  },
  {
    value: "pengumuman",
    label: "Pengumuman",
    hint: "Informasi resmi untuk mahasiswa.",
    placeholder: "Apa yang diumumkan, untuk siapa, batas waktu, dan cara/tautan pendaftaran.",
  },
];

/** Rubrik tetap untuk tiap jenis; "kegiatan" memakai kategori pilihan. */
const KIND_RUBRIC: Partial<Record<Kind, string>> = {
  buletin: "buletin_hmj",
  kemahasiswaan: "kemahasiswaan",
  pengumuman: "pengumuman",
};

const field =
  "w-full rounded-xl border border-foreground/10 bg-white px-3.5 py-3 text-[15px] outline-none transition focus:border-brand-500/50 focus:ring-3 focus:ring-brand-500/10";

/**
 * Editor naskah: tulis sendiri seperti di pengolah kata (subjudul, tebal,
 * foto di tengah tulisan), atau minta AI membuat draf dari foto + konteks lalu
 * sunting. Saat terbit, postingan ikut dikirim ke Instagram bila dicentang.
 */
export function ContentEditor({ media, author, rubrics, defaultHashtags, aiReady = true }: Props) {
  const router = useRouter();
  const isWriter = isStudentWriter(author.role);
  const canPublish = canPublishRole(author.role);
  const allowed = allowedRubrics(author.role);
  const kinds = KINDS.filter((k) => !allowed || allowed.includes(KIND_RUBRIC[k.value] ?? ""));
  const [pending, startTransition] = useTransition();
  const [writing, setWriting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [library, setLibrary] = useState(media);
  const [showLibrary, setShowLibrary] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [kind, setKind] = useState<Kind>(isWriter ? "buletin" : "kegiatan");
  const categories = useMemo(
    () => rubrics.filter((r) => !["buletin_hmj", "pengumuman", "kemahasiswaan"].includes(r.slug)),
    [rubrics],
  );
  const [category, setCategory] = useState<string>(
    categories.find((r) => r.slug === "dokumentasi")?.slug ?? categories[0]?.slug ?? "dokumentasi",
  );
  const [photos, setPhotos] = useState<string[]>([]);
  const [context, setContext] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState(defaultHashtags ?? HASHTAG_BLOCK);
  const [toInstagram, setToInstagram] = useState(true);
  const [bodyKey, setBodyKey] = useState(0);
  const [aiOpen, setAiOpen] = useState(true);

  const kindInfo = KINDS.find((k) => k.value === kind)!;
  const rubric: ContentRubric = (KIND_RUBRIC[kind] ?? category) as ContentRubric;
  const byId = useMemo(() => new Map(library.map((m) => [m.id, m])), [library]);

  async function upload(files: FileList) {
    setUploading(true);
    try {
      for (const f of Array.from(files).slice(0, 10)) {
        const m = await uploadPhoto(f, title || context.slice(0, 80), kind);
        setLibrary((cur) => [m, ...cur]);
        setPhotos((cur) => [...cur, m.id].slice(0, 10));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Foto gagal diunggah.");
    } finally {
      setUploading(false);
    }
  }

  async function writeWithAI() {
    if (context.trim().length < 20) {
      toast.error("Tulis konteks dulu, minimal satu-dua kalimat.");
      return;
    }
    setWriting(true);
    try {
      const res = await fetch("/api/ai/write", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, context, title, mediaIds: photos }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          j.error ??
            (res.status === 504
              ? "AI terlalu lama menjawab. Persingkat konteks lalu coba lagi."
              : `AI gagal menulis (kode ${res.status}). Coba lagi sebentar.`),
        );
      setTitle(j.title);
      setBody(j.body);
      setBodyKey((k) => k + 1);
      setAiOpen(false);
      setCaption(j.caption);
      if (j.hashtags) setHashtags(j.hashtags);
      toast.success("Tulisan siap. Periksa dulu sebelum diterbitkan.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI gagal menulis.");
    } finally {
      setWriting(false);
    }
  }

  function submit(action: "draft" | "review" | "publish") {
    if (!title.trim()) return toast.error("Judul wajib diisi.");
    if (action !== "draft" && !body.trim()) return toast.error("Isi tulisan masih kosong. Tekan “Tulis dengan AI” atau tulis sendiri di kotak naskah.");
    const channels: ContentChannel[] = toInstagram && photos.length ? ["instagram"] : ["internal"];
    startTransition(async () => {
      const status = action === "publish" ? "published" : action === "review" ? "review_divisi" : "draft";
      const res = await fetch("/api/contents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), rubric, status, body, caption, hashtags, channels, mediaIds: photos }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(j.error ?? "Gagal menyimpan.");
        return;
      }
      toast.success(
        action === "publish"
          ? channels.includes("instagram")
            ? "Terbit di website. Sedang dikirim ke Instagram…"
            : "Terbit di website."
          : action === "review"
            ? "Dikirim untuk diperiksa."
            : "Draf tersimpan.",
      );
      router.push(j.content?.id ? `/content/${j.content.id}` : "/content");
      router.refresh();
    });
  }

  const titleWords = title.trim() ? title.trim().split(/\s+/).length : 0;

  const photoPicker = (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        {photos.map((id, i) => {
          const m = byId.get(id);
          return (
            <div key={id} className="relative size-20 overflow-hidden rounded-xl bg-foreground/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m && <img src={m.url} alt={m.alt} className="size-full object-cover" />}
              {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 text-[10px] font-medium text-white">Sampul</span>}
              <button
                type="button"
                onClick={() => setPhotos((cur) => cur.filter((x) => x !== id))}
                aria-label="Lepas foto"
                className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="grid size-20 place-items-center rounded-xl border border-dashed border-foreground/20 text-[12px] text-foreground/60 hover:bg-foreground/[0.03]"
        >
          {uploading ? <Loader2 className="size-5 animate-spin" /> : (
            <span className="flex flex-col items-center gap-1"><ImagePlus className="size-5" />Unggah</span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowLibrary((v) => !v)}
          className="grid size-20 place-items-center rounded-xl border border-dashed border-foreground/20 text-[12px] text-foreground/60 hover:bg-foreground/[0.03]"
        >
          <span className="flex flex-col items-center gap-1"><Images className="size-5" />Media</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) void upload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {showLibrary && (
        <div className="mt-3 grid max-h-64 grid-cols-4 gap-2 overflow-y-auto">
          {library.slice(0, 60).map((m) => {
            const on = photos.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPhotos((cur) => (on ? cur.filter((x) => x !== m.id) : [...cur, m.id].slice(0, 10)))}
                className={cn("relative aspect-square overflow-hidden rounded-lg", on && "ring-2 ring-brand-500")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.alt} loading="lazy" className="size-full object-cover" />
                {on && <span className="absolute right-1 top-1 grid size-5 place-items-center rounded-full bg-brand-600 text-white"><Check className="size-3" /></span>}
              </button>
            );
          })}
        </div>
      )}
    </>
  );

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        {/* Jenis */}
        <section className="rounded-2xl border border-foreground/10 bg-white p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-foreground/60">Jenis tulisan</h2>
          <div className={cn("mt-3 grid grid-cols-1 gap-2", kinds.length === 2 ? "sm:grid-cols-2" : kinds.length === 3 ? "sm:grid-cols-3" : kinds.length > 3 && "sm:grid-cols-2")}>
            {kinds.map((k) => (
              <button
                key={k.value}
                type="button"
                onClick={() => setKind(k.value)}
                className={cn(
                  "rounded-xl border px-4 py-3 text-left transition-colors",
                  kind === k.value ? "border-brand-500/60 bg-brand-500/[0.07]" : "border-foreground/10 hover:bg-foreground/[0.03]",
                )}
              >
                <span className="block text-[15px] font-semibold">{k.label}</span>
                <span className="block text-[13px] text-foreground/65">{k.hint}</span>
              </button>
            ))}
          </div>
          {kind === "kegiatan" && categories.length > 1 && (
            <label className="mt-3 flex items-center gap-2 text-[14px] text-foreground/70">
              Kategori
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-10 rounded-lg border border-foreground/10 bg-white px-2 text-[14px]">
                {categories.map((r) => (
                  <option key={r.id} value={r.slug}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>

        {/* Bantu dengan AI (opsional) */}
        <section className="rounded-2xl border border-brand-500/20 bg-brand-500/[0.03]">
          <button
            type="button"
            onClick={() => setAiOpen((v) => !v)}
            aria-expanded={aiOpen}
            className="flex w-full items-center gap-2 px-5 py-4 text-left"
          >
            <Sparkles className="size-4 text-brand-600" />
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">Bantu buat draf dengan AI</span>
              <span className="block text-[13px] text-foreground/65">Opsional. Tulis poin-poinnya, AI menyusun naskah yang bisa kamu sunting.</span>
            </span>
            <ChevronDown className={cn("size-4 text-foreground/60 transition-transform", aiOpen && "rotate-180")} />
          </button>
          {aiOpen && (
            <div className="px-5 pb-5">
              {!aiReady && (
                <p className="mb-3 flex gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  <span>
                    AI belum tersambung: kunci <code>GEMINI_API_KEY</code> belum diisi di Vercel. Kamu tetap bisa menulis
                    langsung di kotak naskah di bawah.
                  </span>
                </p>
              )}
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={4}
                placeholder={kindInfo.placeholder}
                className={cn(field, "resize-y")}
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button type="button" onClick={writeWithAI} disabled={writing || !aiReady} className="h-11 gap-2 text-[15px]">
                  {writing ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                  {writing ? "AI sedang menulis…" : body.trim() ? "Tulis ulang dengan AI" : "Tulis dengan AI"}
                </Button>
                <span className="text-[13px] text-foreground/60">AI juga melihat foto sampul. Hasilnya menggantikan isi naskah.</span>
              </div>
            </div>
          )}
        </section>

        {/* Naskah */}
        <section className="space-y-3">
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${el.scrollHeight}px`;
            }}
            rows={1}
            placeholder="Judul tulisan"
            aria-label="Judul"
            className="w-full resize-none overflow-hidden bg-transparent px-1 text-[26px] font-bold leading-tight tracking-tight outline-none [field-sizing:content] placeholder:text-foreground/35 sm:text-[32px]"
          />
          <p className={cn("px-1 text-[13px]", titleWords > 10 ? "text-amber-700" : "text-foreground/60")}>
            {titleWords} kata · judul sebaiknya maks 10 kata
          </p>
          <RichEditor
            value={body}
            onChange={setBody}
            resetKey={bodyKey}
            media={library}
            onMediaAdded={(m) => setLibrary((cur) => [m, ...cur])}
            aiReady={aiReady}
            placeholder={kind === "buletin" ? "Tulis artikelmu di sini. Pakai subjudul untuk tiap bagian…" : "Tulis isi berita di sini…"}
          />
        </section>
      </div>

      {/* Samping: foto sampul, Instagram, kirim */}
      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <section className="rounded-2xl border border-foreground/10 bg-white p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-foreground/60">Foto sampul & Instagram</h2>
          <p className="mt-1 text-[13px] text-foreground/65">Foto pertama jadi sampul di website. Untuk foto di tengah tulisan, pakai tombol foto di editor.</p>
          {photoPicker}
        </section>

        <section className="rounded-2xl border border-foreground/10 bg-white p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-foreground/60">Instagram</h2>
          <label className="mt-3 flex items-start gap-2.5 text-[14px]">
            <input type="checkbox" checked={toInstagram} onChange={(e) => setToInstagram(e.target.checked)} className="mt-0.5 size-4" />
            <span>
              Kirim juga ke Instagram saat terbit
              {!photos.length && <span className="block text-[13px] text-amber-700">Butuh minimal satu foto.</span>}
            </span>
          </label>
          <label className="mt-4 block text-[13px] font-medium text-foreground/70">
            Caption
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={7} placeholder="Caption Instagram (dibuat AI bersama draf, atau tulis sendiri)." className={cn(field, "mt-1.5 resize-y text-[14px]")} />
          </label>
          <label className="mt-3 block text-[13px] font-medium text-foreground/70">
            Hashtag
            <input value={hashtags} onChange={(e) => setHashtags(e.target.value)} className={cn(field, "mt-1.5 py-2.5 text-[14px]")} />
          </label>
        </section>

        <section className="space-y-2 rounded-2xl border border-foreground/10 bg-white p-5">
          {canPublish && (
            <Button onClick={() => submit("publish")} disabled={pending} className="h-12 w-full gap-2 text-[15px]">
              {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              Terbitkan{toInstagram && photos.length ? " + Instagram" : ""}
            </Button>
          )}
          <Button onClick={() => submit("review")} disabled={pending} variant={canPublish ? "secondary" : "primary"} className="h-11 w-full">
            Kirim untuk diperiksa
          </Button>
          <Button onClick={() => submit("draft")} disabled={pending} variant="ghost" className="h-11 w-full">
            Simpan draf
          </Button>
          {isWriter && <p className="pt-1 text-[13px] text-foreground/65">Tulisanmu terbit setelah diperiksa tim Humas.</p>}
        </section>
      </aside>
    </div>
  );
}
