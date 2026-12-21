import test from "node:test";
import assert from "node:assert/strict";
import { parseEditionDraft } from "./editions";
import { splitTitleAuthor } from "../client/docx-import";
import { allowedRubrics, canManageEditions, canPublish, canWriteRubric } from "../auth/roles";

const body = "Ekonomi syariah tumbuh pesat di Indonesia. ".repeat(4);

test("edisi sah dirapikan", () => {
  const r = parseEditionDraft({ number: "3", title: "  Ekonomi Hijau ", articles: [{ title: "Sukuk Hijau", author: "Siti", body }] });
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.number, 3);
    assert.equal(r.value.title, "Ekonomi Hijau");
    assert.equal(r.value.articles[0].author, "Siti");
  }
});

test("edisi tanpa penulis/judul/nomor ditolak dengan pesan jelas", () => {
  const noAuthor = parseEditionDraft({ number: 1, title: "Tema", articles: [{ title: "Judul", author: "", body }] });
  assert.equal(noAuthor.ok, false);
  if (!noAuthor.ok) assert.match(noAuthor.error, /penulis/);
  assert.equal(parseEditionDraft({ number: 0, title: "Tema", articles: [{ title: "Judul", author: "A", body }] }).ok, false);
  assert.equal(parseEditionDraft({ number: 1, title: "Tema", articles: [] }).ok, false);
});

test("judul dan penulis terbaca dari awal naskah", () => {
  const r = splitTitleAuthor(`## Peran Zakat Produktif\n\nPenulis: Ahmad Fauzi\n\n${body}`, "naskah.docx");
  assert.equal(r.title, "Peran Zakat Produktif");
  assert.equal(r.author, "Ahmad Fauzi");
  assert.ok(r.body.startsWith("Ekonomi syariah"));
  const noHeading = splitTitleAuthor(body, "03_wakaf-uang.docx");
  assert.equal(noHeading.title, "03 wakaf uang");
  assert.equal(noHeading.author, "");
});

test("peran: Redaksi HMJ menulis buletin & kemahasiswaan, tidak menerbitkan", () => {
  assert.deepEqual(allowedRubrics("hmj"), ["buletin_hmj", "kemahasiswaan"]);
  assert.equal(canWriteRubric("hmj", "kemahasiswaan"), true);
  assert.equal(canWriteRubric("anggota", "kemahasiswaan"), false);
  assert.equal(canWriteRubric("admin", "dokumentasi"), true);
  assert.equal(canPublish("hmj"), false);
  assert.equal(canPublish("admin"), true);
  assert.equal(canManageEditions("hmj"), true);
  assert.equal(canManageEditions("anggota"), false);
});
