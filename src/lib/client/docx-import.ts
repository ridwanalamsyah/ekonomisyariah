"use client";

/**
 * Impor naskah buletin dari file Word (.docx), .md, atau .txt di browser.
 * Word diubah ke HTML oleh mammoth, lalu ke markdown yang dipakai editor
 * dan website: subjudul, tebal/miring, tautan, daftar, kutipan, dan foto
 * (foto di dalam Word ikut diunggah ke Pustaka Media).
 */
import { uploadPhoto } from "./media-upload";

export type ImportedArticle = {
  title: string;
  author: string;
  body: string;
  mediaIds: string[];
  fileName: string;
  /** Jumlah foto di dalam Word yang gagal diunggah. */
  photoErrors?: number;
};

const AUTHOR_LINE = /^\s*(?:penulis|oleh|ditulis oleh|author)\s*[:：-]?\s*(.{2,120})$/i;

function inline(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").replace(/\s+/g, " ");
  if (!(node instanceof HTMLElement)) return "";
  const inner = () => Array.from(node.childNodes).map(inline).join("");
  switch (node.tagName) {
    case "STRONG":
    case "B": {
      const t = inner().trim();
      return t ? `**${t}**` : "";
    }
    case "EM":
    case "I": {
      const t = inner().trim();
      return t ? `*${t}*` : "";
    }
    case "A": {
      const href = node.getAttribute("href") ?? "";
      const t = inner().trim();
      return /^https?:\/\//.test(href) && t ? `[${t}](${href})` : t;
    }
    case "BR":
      return " ";
    case "IMG":
      return ""; // foto ditangani sebagai blok tersendiri
    case "SUP":
    case "SUB":
      return inner();
    default:
      return inner();
  }
}

function images(el: Element): string[] {
  return Array.from(el.querySelectorAll("img"))
    .map((img) => {
      const src = img.getAttribute("src") ?? "";
      if (!/^https?:\/\/|^\//.test(src)) return "";
      const alt = (img.getAttribute("alt") ?? "").replace(/[[\]]/g, "").trim();
      return `![${alt}](${src})`;
    })
    .filter(Boolean);
}

/** HTML hasil mammoth → markdown. */
export function htmlToMarkdown(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild!;
  const blocks: string[] = [];
  for (const el of Array.from(root.children)) {
    const text = inline(el).trim();
    switch (el.tagName) {
      case "H1":
      case "H2":
        if (text) blocks.push(`## ${text.replace(/\*\*/g, "")}`);
        break;
      case "H3":
      case "H4":
      case "H5":
      case "H6":
        if (text) blocks.push(`### ${text.replace(/\*\*/g, "")}`);
        break;
      case "UL":
      case "OL": {
        const items = Array.from(el.children)
          .map((li, i) => {
            const t = inline(li).trim();
            return t ? `${el.tagName === "OL" ? `${i + 1}.` : "-"} ${t}` : "";
          })
          .filter(Boolean);
        if (items.length) blocks.push(items.join("\n"));
        break;
      }
      case "BLOCKQUOTE":
        if (text) blocks.push(`> ${text}`);
        break;
      case "TABLE": {
        const rows = Array.from(el.querySelectorAll("tr"))
          .map((tr) => Array.from(tr.children).map((td) => inline(td).trim()).join(" | "))
          .filter((r) => r.replace(/[\s|]/g, ""));
        if (rows.length) blocks.push(rows.join("\n\n"));
        break;
      }
      default:
        if (text) blocks.push(text);
    }
    blocks.push(...images(el));
  }
  return blocks.join("\n\n");
}

/**
 * Pisahkan judul dan penulis dari awal naskah:
 * - judul = subjudul pertama, atau baris pendek pertama, atau nama file;
 * - penulis = baris "Penulis: …" / "Oleh: …" di bagian awal naskah.
 */
export function splitTitleAuthor(markdown: string, fileName: string): Omit<ImportedArticle, "mediaIds" | "fileName"> {
  const blocks = markdown.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  let title = "";
  let author = "";
  const first = blocks[0] ?? "";
  const plain = (s: string) => s.replace(/^#+\s*/, "").replace(/\*\*|\*/g, "").trim();
  if (/^#{2,3}\s/.test(first) || (first.length <= 150 && !/[.!?]$/.test(plain(first)) && !first.startsWith("!["))) {
    title = plain(first);
    blocks.shift();
  }
  for (let i = 0; i < Math.min(4, blocks.length); i++) {
    const m = plain(blocks[i]).match(AUTHOR_LINE);
    if (m) {
      author = m[1].trim();
      blocks.splice(i, 1);
      break;
    }
  }
  if (!title) title = fileName.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim();
  return { title, author, body: blocks.join("\n\n") };
}

export async function importArticleFile(file: File): Promise<ImportedArticle> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt") || name.endsWith(".md")) {
    const text = (await file.text()).replace(/\r\n/g, "\n");
    const md = name.endsWith(".txt") ? text.split(/\n\s*\n/).map((p) => p.replace(/\n/g, " ").trim()).join("\n\n") : text;
    return { ...splitTitleAuthor(md, file.name), mediaIds: [], fileName: file.name };
  }
  if (!name.endsWith(".docx")) throw new Error(`${file.name}: format belum didukung. Pakai .docx (Word), .txt, atau .md.`);

  const mod = await import("mammoth");
  const mammoth = (mod as unknown as { default?: typeof mod }).default ?? mod;
  const mediaIds: string[] = [];
  let photoErrors = 0;
  const result = await mammoth.convertToHtml(
    { arrayBuffer: await file.arrayBuffer() },
    {
      convertImage: mammoth.images.imgElement(async (image) => {
        try {
          const buf = await image.readAsArrayBuffer();
          const ext = (image.contentType.split("/")[1] ?? "png").replace("jpeg", "jpg");
          const photo = new File([buf], `${file.name.replace(/\.docx$/i, "")}-${mediaIds.length + 1}.${ext}`, {
            type: image.contentType,
          });
          const m = await uploadPhoto(photo, "", "buletin");
          mediaIds.push(m.id);
          return { src: m.url };
        } catch {
          photoErrors++;
          return { src: "" };
        }
      }),
    },
  );
  const md = htmlToMarkdown(result.value);
  if (!md.trim()) throw new Error(`${file.name}: isinya kosong atau tidak terbaca.`);
  return { ...splitTitleAuthor(md, file.name), mediaIds, fileName: file.name, photoErrors };
}
