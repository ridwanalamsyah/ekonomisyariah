"use client";

import type { MediaAsset } from "@/lib/data/types";

/** Foto apa pun → JPG maks 2048 px (Instagram hanya menerima JPG; unggahan lebih ringan). */
export async function toJpeg(file: File): Promise<{ file: File; width: number; height: number }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2048 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  const blob: Blob = await new Promise((r, j) => canvas.toBlob((b) => (b ? r(b) : j(new Error("Foto gagal diproses."))), "image/jpeg", 0.86));
  return { file: new File([blob], file.name.replace(/\.[a-z0-9]+$/i, "") + ".jpg", { type: "image/jpeg" }), width: w, height: h };
}

/** Unggah satu foto ke Pustaka Media dan kembalikan datanya. */
export async function uploadPhoto(f: File, alt: string, tag: string): Promise<MediaAsset> {
  const { file, width, height } = await toJpeg(f);
  const form = new FormData();
  form.append("file", file);
  form.append("width", String(width));
  form.append("height", String(height));
  form.append("alt", alt || "Foto kegiatan Ekonomi Syariah");
  form.append("tags", tag);
  const res = await fetch("/api/media", { method: "POST", body: form });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.media) throw new Error(j.error ?? "Foto gagal diunggah.");
  return j.media as MediaAsset;
}
