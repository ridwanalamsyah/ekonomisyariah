"use client";

/**
 * Editor naskah ala pengolah kata: judul bagian, tebal/miring, daftar,
 * kutipan, tautan, dan foto di tengah tulisan (dengan keterangan foto).
 * Disimpan sebagai markdown — format yang dibaca website (ArticleBody) dan
 * dihasilkan AI — jadi tulisan lama tetap terbuka tanpa konversi.
 */

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder, CharacterCount } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { toast } from "sonner";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  Images,
  Undo2,
  Redo2,
  Sparkles,
  Loader2,
  Pilcrow,
  X,
} from "lucide-react";
import type { MediaAsset } from "@/lib/data/types";
import { uploadPhoto } from "@/lib/client/media-upload";
import { cn } from "@/lib/utils";

type AssistAction = "perbaiki" | "ringkas" | "formal" | "santai" | "perluas";
const AI_ACTIONS: { value: AssistAction; label: string }[] = [
  { value: "perbaiki", label: "Rapikan ejaan & kalimat" },
  { value: "ringkas", label: "Ringkas" },
  { value: "perluas", label: "Kembangkan" },
  { value: "formal", label: "Gaya resmi" },
  { value: "santai", label: "Gaya santai" },
];

export interface RichEditorProps {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  media?: MediaAsset[];
  onMediaAdded?: (m: MediaAsset) => void;
  aiReady?: boolean;
  minHeight?: number;
  /** Ubah nilai ini untuk memaksa isi editor diganti dari luar (mis. hasil AI). */
  resetKey?: number;
}

export function RichEditor({
  value,
  onChange,
  placeholder = "Mulai menulis di sini…",
  media = [],
  onMediaAdded,
  aiReady = true,
  minHeight = 420,
  resetKey = 0,
}: RichEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // Format di luar yang dibaca website sengaja dimatikan.
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      Markdown,
    ],
    content: value,
    contentType: "markdown",
    editorProps: {
      attributes: {
        class: "rich-prose outline-none",
        style: `min-height:${minHeight}px`,
        "aria-label": "Isi tulisan",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
  });

  // Ganti isi dari luar (mis. "Tulis dengan AI") tanpa merusak riwayat ketikan biasa.
  const lastReset = useRef(resetKey);
  useEffect(() => {
    if (!editor || resetKey === lastReset.current) return;
    lastReset.current = resetKey;
    editor.commands.setContent(value, { contentType: "markdown" });
  }, [editor, resetKey, value]);

  return (
    <div className="rounded-2xl border border-foreground/10 bg-white focus-within:border-brand-500/40">
      {editor && <Toolbar editor={editor} media={media} onMediaAdded={onMediaAdded} aiReady={aiReady} />}
      <div className="px-4 pb-6 pt-4 sm:px-8">
        <EditorContent editor={editor} />
      </div>
      {editor && <Footer editor={editor} />}
    </div>
  );
}

function Footer({ editor }: { editor: Editor }) {
  const words = useEditorState({ editor, selector: ({ editor }) => editor.storage.characterCount.words() as number });
  return (
    <div className="flex items-center justify-between border-t border-foreground/[0.07] px-4 py-2 text-[12px] text-foreground/60 sm:px-8">
      <span>{words} kata · ±{Math.max(1, Math.round(words / 200))} menit baca</span>
      <span className="hidden sm:inline">Ctrl+B tebal · Ctrl+I miring · ketik “## ” untuk subjudul</span>
    </div>
  );
}

function Btn({
  on,
  label,
  onClick,
  children,
  disabled,
}: {
  on?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg text-foreground/75 transition-colors hover:bg-foreground/[0.06] disabled:opacity-40",
        on && "bg-brand-500/10 text-brand-700 dark:text-brand-300",
      )}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-foreground/10" />;
}

function Toolbar({
  editor,
  media,
  onMediaAdded,
  aiReady,
}: {
  editor: Editor;
  media: MediaAsset[];
  onMediaAdded?: (m: MediaAsset) => void;
  aiReady: boolean;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      p: e.isActive("paragraph"),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      image: e.isActive("image"),
      alt: (e.getAttributes("image").alt as string) ?? "",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
      empty: e.state.selection.empty,
    }),
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [picker, setPicker] = useState(false);
  const [aiMenu, setAiMenu] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);

  const c = () => editor.chain().focus();

  function insertImage(src: string, alt: string) {
    c().setImage({ src, alt }).run();
    // Paragraf kosong setelah foto supaya bisa lanjut mengetik.
    c().createParagraphNear().run();
  }

  async function upload(files: FileList) {
    setUploading(true);
    try {
      for (const f of Array.from(files).slice(0, 5)) {
        const m = await uploadPhoto(f, "", "artikel");
        onMediaAdded?.(m);
        insertImage(m.url, m.alt && m.alt !== "Foto kegiatan Ekonomi Syariah" ? m.alt : "");
      }
      toast.success("Foto disisipkan. Klik fotonya untuk menambah keterangan.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Foto gagal diunggah.");
    } finally {
      setUploading(false);
    }
  }

  function setLink() {
    const prev = (editor.getAttributes("link").href as string) ?? "";
    const url = window.prompt("Alamat tautan (kosongkan untuk menghapus):", prev || "https://");
    if (url === null) return;
    if (!url.trim() || url.trim() === "https://") return void c().extendMarkRange("link").unsetLink().run();
    if (!/^(https?:\/\/|\/|mailto:)/i.test(url.trim())) return void toast.error("Tautan harus diawali https://, / atau mailto:");
    c().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  async function runAI(action: AssistAction) {
    setAiMenu(false);
    const { from, to, empty } = editor.state.selection;
    if (empty) return void toast.error("Blok (pilih) dulu kalimat atau paragraf yang ingin dibantu AI.");
    const text = editor.state.doc.textBetween(from, to, "\n\n");
    if (text.trim().length < 3) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/ai/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, text: text.slice(0, 4000), field: "isi artikel" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? (res.status === 504 ? "AI terlalu lama menjawab. Coba lagi." : `AI gagal (kode ${res.status}).`));
      editor.chain().focus().insertContentAt({ from, to }, String(j.text), { contentType: "markdown" }).run();
      toast.success("Teks diganti. Tekan Ctrl+Z bila ingin membatalkan.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI gagal.");
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <div className="sticky top-0 z-10 rounded-t-2xl border-b border-foreground/[0.07] bg-white/95 backdrop-blur">
      <div role="toolbar" aria-label="Format tulisan" className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
        <Btn label="Paragraf biasa" on={s.p && !s.ul && !s.ol && !s.quote} onClick={() => c().setParagraph().run()}>
          <Pilcrow className="size-4" />
        </Btn>
        <Btn label="Subjudul besar" on={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="size-[18px]" />
        </Btn>
        <Btn label="Subjudul kecil" on={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="size-[18px]" />
        </Btn>
        <Sep />
        <Btn label="Tebal (Ctrl+B)" on={s.bold} onClick={() => c().toggleBold().run()}>
          <Bold className="size-4" />
        </Btn>
        <Btn label="Miring (Ctrl+I)" on={s.italic} onClick={() => c().toggleItalic().run()}>
          <Italic className="size-4" />
        </Btn>
        <Btn label="Tautan" on={s.link} onClick={setLink}>
          <Link2 className="size-4" />
        </Btn>
        <Sep />
        <Btn label="Daftar berpoin" on={s.ul} onClick={() => c().toggleBulletList().run()}>
          <List className="size-4" />
        </Btn>
        <Btn label="Daftar bernomor" on={s.ol} onClick={() => c().toggleOrderedList().run()}>
          <ListOrdered className="size-4" />
        </Btn>
        <Btn label="Kutipan" on={s.quote} onClick={() => c().toggleBlockquote().run()}>
          <Quote className="size-4" />
        </Btn>
        <Sep />
        <Btn label="Sisipkan foto dari perangkat" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
        </Btn>
        {media.length > 0 && (
          <Btn label="Sisipkan foto dari Pustaka Media" on={picker} onClick={() => setPicker((v) => !v)}>
            <Images className="size-4" />
          </Btn>
        )}
        <Sep />
        <Btn label="Batalkan (Ctrl+Z)" onClick={() => c().undo().run()} disabled={!s.canUndo}>
          <Undo2 className="size-4" />
        </Btn>
        <Btn label="Ulangi (Ctrl+Y)" onClick={() => c().redo().run()} disabled={!s.canRedo}>
          <Redo2 className="size-4" />
        </Btn>
        <div className="relative ml-auto shrink-0 pl-1">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setAiMenu((v) => !v)}
            disabled={!aiReady || aiBusy}
            title={aiReady ? "Bantu teks yang dipilih dengan AI" : "AI belum tersambung"}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-brand-700 hover:bg-brand-500/10 disabled:opacity-40 dark:text-brand-300"
          >
            {aiBusy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            AI
          </button>
        </div>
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

      {aiMenu && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-foreground/[0.07] px-3 py-2">
          <span className="mr-1 text-[12px] text-foreground/60">{s.empty ? "Blok teksnya dulu, lalu pilih:" : "Untuk teks yang dipilih:"}</span>
          {AI_ACTIONS.map((a) => (
            <button
              key={a.value}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runAI(a.value)}
              className="rounded-full border border-foreground/10 px-3 py-1 text-[12.5px] hover:bg-brand-500/5"
            >
              {a.label}
            </button>
          ))}
        </div>
      )}

      {s.image && (
        <div className="flex items-center gap-2 border-t border-foreground/[0.07] px-3 py-2">
          <label htmlFor="rich-alt" className="shrink-0 text-[12px] font-medium text-foreground/70">
            Keterangan foto
          </label>
          <input
            id="rich-alt"
            key={s.alt}
            defaultValue={s.alt}
            placeholder="Mis. Peserta seminar wakaf di Aula FEBI"
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            onBlur={(e) => editor.chain().updateAttributes("image", { alt: e.currentTarget.value.trim() }).run()}
            className="h-8 min-w-0 flex-1 rounded-lg border border-foreground/10 px-2.5 text-[13px] outline-none focus:border-brand-500/50"
          />
          <Btn label="Hapus foto" onClick={() => c().deleteSelection().run()}>
            <X className="size-4" />
          </Btn>
        </div>
      )}

      {picker && (
        <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto border-t border-foreground/[0.07] p-3 sm:grid-cols-8">
          {media.slice(0, 64).map((m) => (
            <button
              key={m.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                insertImage(m.url, m.alt && m.alt !== "Foto kegiatan Ekonomi Syariah" ? m.alt : "");
                setPicker(false);
              }}
              className="aspect-square overflow-hidden rounded-lg ring-brand-500 hover:ring-2"
              title={m.alt}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.alt} loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
