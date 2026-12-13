import test from "node:test";
import assert from "node:assert/strict";
import { kegiatanSlug, kegiatanHref, kegiatanText, sourceHost } from "./kegiatan";

test("kegiatanSlug: 9 kata pertama + tanggal, tanpa aksen & simbol", () => {
  assert.equal(
    kegiatanSlug({ title: "Perkuat Tridharma, Prodi Ekonomi Syariah Jalin Kemitraan dengan STAI Muttaqien Purwakarta", date: "2026-11-05" }),
    "perkuat-tridharma-prodi-ekonomi-syariah-jalin-kemitraan-dengan-stai-20261105",
  );
  assert.equal(kegiatanSlug({ title: "Café & Zakat!", date: "2026-01-02" }), "cafe-dan-zakat-20260102");
  assert.equal(kegiatanSlug({ title: "???", date: "2026-01-02" }), "kegiatan-20260102");
});

test("kegiatanHref memakai prefix /prodi/kegiatan", () => {
  assert.match(kegiatanHref({ title: "A b", date: "2026-01-01" }), /^\/prodi\/kegiatan\/a-b-20260101$/);
});

test("kegiatanText: isi lengkap lebih dulu, lalu ringkasan", () => {
  const base = { title: "x", date: "2026-01-01", summary: "ringkas", category: "Kegiatan" } as never;
  assert.equal(kegiatanText({ ...(base as object), body: "  isi  " } as never), "isi");
  assert.equal(kegiatanText({ ...(base as object), body: "" } as never), "ringkas");
});

test("sourceHost hanya menerima http(s) dan membuang www", () => {
  assert.equal(sourceHost("https://www.uinsgd.ac.id/abc"), "uinsgd.ac.id");
  assert.equal(sourceHost("javascript:alert(1)"), null);
  assert.equal(sourceHost(undefined), null);
});
