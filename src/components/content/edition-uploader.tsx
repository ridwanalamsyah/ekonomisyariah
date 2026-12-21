"use client";

/**
 * Unggah satu edisi Buletin Mahasiswa sekaligus: pilih banyak file Word
 * (.docx) bersamaan, periksa judul & penulis tiap artikel, lalu terbitkan
 * (tim Humas) atau kirim untuk diperiksa (Redaksi HMJ).
 */
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, FileText, ImagePlus, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { importArticleFile } from "@/lib/client/docx-import";
import { uploadPhoto } from "@/lib/client/media-upload";
import { cn } from "@/lib/utils";

type Row = {
  key: string;
  title: string;
  author: string;
  body: string;
  mediaIds: string[];
  fileName?: string;
  open: boolean;
};

const field =
  "w-full rounded-xl border border-foreground/10 bg-white px-3.5 py-2.5 text-[15px] outline-none transition focus:border-brand-500/50 focus:ring-3 focus:ring-brand-500/10";

let seq = 0;
const newKey = () => `a${Date.now().toString(36)}${seq++}`;

export function EditionUploader({ nextNumber, canPublish }: { nextNumber: number; canPublish: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [number, setNumber] = useState(String(nextNumber));
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cover, setCover] = useState<{ id: string; url: string } | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [importing, setImporting] = useState(0);
  const [coverUploading, setCoverUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const update = (key: string, patch: Partial<Row>) =>
    setRows((cur) => cur.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (!list.length) return;
    setImporting((n) => n + list.length);
    // Satu per satu agar urutan artikel mengikuti urutan file yang dipilih.
    for (const f of list.sort((a, b) => a.name.localeCompare(b.name, "id", { numeric: true }))) {
      try {
        const { photoErrors, ...a } = await importArticleFile(f);
        setRows((cur) => [...cur, { key: newKey(), ...a, open: false }]);
        if (photoErrors)
          toast.warning(`${f.name}: ${photoErrors} foto di dalam Word gagal diunggah. Sisipkan ulang lewat editor artikel.`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : `${f.name} gagal dibaca.`);
      } finally {
        setImporting((n) => n - 1);
      }
    }
  }

  async function pickCover(f: File) {
    setCoverUploading(true);
    try {
      const m = await uploadPhoto(f, `Sampul Buletin Mahasiswa Edisi ${number}`, "buletin");
      setCover({ id: m.id, url: m.url });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sampul gagal diunggah.");
    } finally {
      setCoverUploading(false);
    }
  }

  function move(i: number, d: -1 | 1) {
    setRows((cur) => {
      const j = i + d;
      if (j < 0 || j >= cur.length) return cur;
      const next = cur.slice();
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function submit(action: "draft" | "review" | "publish") {
    if (!title.trim()) return toast.error("Tema edisi wajib diisi.");
    if (!rows.length) return toast.error("Tambahkan minimal satu artikel.");
    const missing = rows.findIndex((r) => !r.author.trim());
    if (missing >= 0) {
      update(rows[missing].key, { open: true });
      return toast.error(`Artikel ${missing + 1}: nama penulis wajib diisi.`);
    }
    startTransition(async () => {
      const res = await fetch("/api/editions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: Number(number),
          title,
          description,
          coverMediaId: cover?.id ?? null,
          action,
          articles: rows.map((r) => ({ title: r.title, author: r.author, body: r.body, mediaIds: r.mediaIds })),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(j.error ?? `Gagal menyimpan edisi (kode ${res.status}).`);
        return;
      }
      toast.success(
        j.edition?.status === "published"
          ? `Edisi ${number} terbit dengan ${rows.length} artikel.`
          : j.edition?.status === "review"
            ? `Edisi ${number} dikirim untuk diperiksa tim Humas.`
            : `Draf edisi ${number} tersimpan.`,
      );
      router.push("/content/edisi");
      router.refresh();
    });
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <section className="rounded-2xl border border-foreground/10 bg-white p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-foreground/60">Data edisi</h2>
          <div className="mt-3 grid grid-cols-[110px_minmax(0,1fr)] gap-3">
            <label className="block text-[13px] font-medium text-foreground/70">
              Nomor edisi
              <input
                value={number}
                onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                className={cn(field, "mt-1.5")}
              />
            </label>
            <label className="block text-[13px] font-medium text-foreground/70">
              Tema edisi
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Ekonomi Hijau dalam Perspektif Syariah"
                className={cn(field, "mt-1.5")}
              />
            </label>
          </div>
          <label className="mt-3 block text-[13px] font-medium text-foreground/70">
            Pengantar redaksi (opsional)
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Satu-dua kalimat tentang isi edisi ini."
              className={cn(field, "mt-1.5 resize-y")}
            />
          </label>
        </section>

        <section className="rounded-2xl border border-foreground/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[13px] font-semibold uppercase tracking-wide text-foreground/60">
                Artikel ({rows.length})
              </h2>
              <p className="mt-1 text-[13px] text-foreground/65">
                Pilih banyak file Word sekaligus. Judul dan baris “Penulis: …” di awal naskah terbaca otomatis.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                multiple
                accept=".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
                className="hidden"
                aria-label="Pilih file naskah"
                onChange={(e) => {
                  if (e.target.files) void addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <Button onClick={() => fileRef.current?.click()} className="gap-1.5" disabled={importing > 0}>
                {importing > 0 ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                {importing > 0 ? `Membaca ${importing} file…` : "Pilih file Word"}
              </Button>
              <Button
                variant="secondary"
                className="gap-1.5"
                onClick={() => setRows((cur) => [...cur, { key: newKey(), title: "", author: "", body: "", mediaIds: [], open: true }])}
              >
                <Plus className="size-4" /> Tulis manual
              </Button>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void addFiles(e.dataTransfer.files);
            }}
            className={cn(
              "mt-4 rounded-xl border border-dashed border-foreground/15 p-4 text-center text-[14px] text-foreground/60",
              rows.length > 0 && "hidden sm:block",
            )}
          >
            <FileText className="mx-auto size-6 text-foreground/40" />
            Seret file .docx ke sini, atau tekan <strong>Pilih file Word</strong>.
          </div>

          <ol className="mt-4 space-y-3">
            {rows.map((r, i) => {
              const words = r.body.trim() ? r.body.trim().split(/\s+/).length : 0;
              return (
                <li key={r.key} className="rounded-xl border border-foreground/10 p-4" data-testid="edition-article">
                  <div className="flex items-start gap-3">
                    <span className="mt-2 grid size-7 shrink-0 place-items-center rounded-full bg-brand-500/10 text-[13px] font-semibold text-brand-700">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        value={r.title}
                        onChange={(e) => update(r.key, { title: e.target.value })}
                        placeholder="Judul artikel"
                        aria-label={`Judul artikel ${i + 1}`}
                        className={cn(field, "font-semibold")}
                      />
                      <input
                        value={r.author}
                        onChange={(e) => update(r.key, { author: e.target.value })}
                        placeholder="Nama penulis"
                        aria-label={`Penulis artikel ${i + 1}`}
                        className={cn(field, !r.author.trim() && "border-amber-400")}
                      />
                      <p className="text-[13px] text-foreground/60">
                        {words} kata{r.mediaIds.length ? ` · ${r.mediaIds.length} foto` : ""}
                        {r.fileName ? ` · ${r.fileName}` : ""}
                        {" · "}
                        <button
                          type="button"
                          className="font-medium text-brand-700 hover:underline"
                          onClick={() => update(r.key, { open: !r.open })}
                        >
                          {r.open ? "Tutup isi" : "Lihat/ubah isi"}
                        </button>
                      </p>
                      {r.open && (
                        <textarea
                          value={r.body}
                          onChange={(e) => update(r.key, { body: e.target.value })}
                          rows={10}
                          aria-label={`Isi artikel ${i + 1}`}
                          placeholder="Tempel isi artikel. Subjudul diawali ## , tebal **seperti ini**."
                          className={cn(field, "resize-y font-mono text-[13px] leading-relaxed")}
                        />
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-1">
                      <button type="button" aria-label="Naikkan" onClick={() => move(i, -1)} className="rounded-lg p-1.5 hover:bg-foreground/5 disabled:opacity-30" disabled={i === 0}>
                        <ArrowUp className="size-4" />
                      </button>
                      <button type="button" aria-label="Turunkan" onClick={() => move(i, 1)} className="rounded-lg p-1.5 hover:bg-foreground/5 disabled:opacity-30" disabled={i === rows.length - 1}>
                        <ArrowDown className="size-4" />
                      </button>
                      <button type="button" aria-label="Hapus artikel" onClick={() => setRows((cur) => cur.filter((x) => x.key !== r.key))} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <section className="rounded-2xl border border-foreground/10 bg-white p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-wide text-foreground/60">Sampul edisi</h2>
          <p className="mt-1 text-[13px] text-foreground/65">Tampil besar di website. Artikel tanpa foto memakai sampul ini.</p>
          <input
            ref={coverRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Pilih sampul edisi"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void pickCover(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => coverRef.current?.click()}
            className="mt-3 grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-xl border border-dashed border-foreground/15 bg-foreground/[0.02] text-[14px] text-foreground/60 hover:bg-foreground/[0.04]"
          >
            {coverUploading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.url} alt="Sampul edisi" className="size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-1.5">
                <ImagePlus className="size-6" /> Unggah sampul
              </span>
            )}
          </button>
        </section>

        <section className="space-y-2 rounded-2xl border border-foreground/10 bg-white p-5">
          {canPublish && (
            <Button onClick={() => submit("publish")} disabled={pending || importing > 0} className="h-12 w-full gap-2 text-[15px]">
              {pending && <Loader2 className="size-4 animate-spin" />}
              Terbitkan edisi
            </Button>
          )}
          <Button
            onClick={() => submit("review")}
            disabled={pending || importing > 0}
            variant={canPublish ? "secondary" : "primary"}
            className="h-11 w-full gap-2"
          >
            {pending && !canPublish && <Loader2 className="size-4 animate-spin" />}
            Kirim untuk diperiksa
          </Button>
          <Button onClick={() => submit("draft")} disabled={pending || importing > 0} variant="ghost" className="h-11 w-full">
            Simpan draf
          </Button>
          {!canPublish && (
            <p className="pt-1 text-[13px] text-foreground/65">Edisi terbit setelah diperiksa tim Humas.</p>
          )}
        </section>
      </aside>
    </div>
  );
}
