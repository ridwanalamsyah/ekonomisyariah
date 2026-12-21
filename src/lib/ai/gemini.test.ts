import test from "node:test";
import assert from "node:assert/strict";
import { rankModels } from "./gemini";

test("rankModels: GEMINI_MODEL didahulukan, lalu flash stabil terbaru", () => {
  const avail = [
    "gemini-2.5-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash-preview",
    "gemini-flash-latest",
    "gemini-3.5-pro",
    "text-embedding-004",
  ];
  assert.deepEqual(rankModels(avail, "gemini-3.5-pro"), [
    "gemini-3.5-pro",
    "gemini-3.5-flash",
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-3.5-flash-lite",
  ]);
});

test("rankModels: tanpa daftar dari Google memakai cadangan statis", () => {
  const r = rankModels(null);
  assert.equal(r[0], "gemini-flash-latest");
  assert.ok(r.length >= 3);
});

test("thinkingFor: rendah untuk 3.x, nol untuk 2.5, kosong untuk lite", async () => {
  const { thinkingFor } = await import("./gemini");
  assert.deepEqual(thinkingFor("gemini-3.7-flash"), { thinkingLevel: "LOW" });
  assert.deepEqual(thinkingFor("gemini-flash-latest"), { thinkingLevel: "LOW" });
  assert.deepEqual(thinkingFor("gemini-2.5-flash"), { thinkingBudget: 0 });
  assert.equal(thinkingFor("gemini-3-flash-lite"), undefined);
});
