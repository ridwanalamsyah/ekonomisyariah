/**
 * Pentest ringan otomatis: gerbang login, API tanpa sesi, celah matcher,
 * header keamanan, kebocoran info, XSS terpantul, dan proteksi formulir.
 * Hanya mengirim permintaan baca atau data yang pasti ditolak.
 */
import { test, expect } from "@playwright/test";
import { CMS_PAGES } from "./pages";

test.describe("gerbang login", () => {
  for (const path of CMS_PAGES) {
    test(`tertutup: ${path}`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      expect([302, 307, 308]).toContain(res.status());
      expect(res.headers()["location"]).toContain("/login");
    });
  }
});

const PRIVATE_API: [string, string][] = [
  ["GET", "/api/members"],
  ["GET", "/api/members/mbr-ridwan"],
  ["GET", "/api/members/pending"],
  ["GET", "/api/contents"],
  ["GET", "/api/backup"],
  ["GET", "/api/ekspor"],
  ["GET", "/api/website"],
  ["GET", "/api/website/history"],
  ["GET", "/api/formulir-admin/export"],
  ["GET", "/api/instagram/token"],
  ["GET", "/api/captions/versions?contentId=x"],
  ["POST", "/api/captions"],
  ["POST", "/api/media"],
  ["POST", "/api/upload/image"],
  ["POST", "/api/events"],
  ["POST", "/api/members"],
  ["PUT", "/api/website"],
  ["PUT", "/api/branding"],
  ["PUT", "/api/bio"],
  ["DELETE", "/api/contents/x"],
];

test.describe("API butuh sesi", () => {
  for (const [method, path] of PRIVATE_API) {
    test(`${method} ${path}`, async ({ request }) => {
      const res = await request.fetch(path, { method, maxRedirects: 0, data: method === "GET" ? undefined : {} });
      expect(res.status(), await res.text().catch(() => "")).not.toBeLessThan(300);
      expect(res.status()).not.toBe(500);
    });
  }
});

test.describe("akhiran file statis tidak melewati gerbang", () => {
  for (const path of ["/api/members/mbr-ridwan.png", "/api/contents/x.js", "/api/website.css", "/api/backup.json"]) {
    test(path, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      const body = await res.text();
      expect(body).not.toMatch(/"email"\s*:/);
      expect(res.status()).not.toBe(200);
    });
  }
});

test("header keamanan terpasang", async ({ request }) => {
  const h = (await request.get("/")).headers();
  expect(h["x-frame-options"]).toBe("SAMEORIGIN");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBeTruthy();
  expect(h["content-security-policy"]).toContain("frame-ancestors");
  expect(h["strict-transport-security"]).toContain("max-age");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("health check publik tidak membocorkan log/konfigurasi", async ({ request }) => {
  const res = await request.get("/api/auth/health");
  const j = await res.json();
  expect(j.recentErrors).toBeUndefined();
  expect(j.AUTH_URL).toBeUndefined();
  expect(JSON.stringify(j)).not.toMatch(/@/);
});

test("pencarian tidak memantulkan skrip (XSS)", async ({ page }) => {
  let alerted = false;
  page.on("dialog", async (d) => {
    alerted = true;
    await d.dismiss();
  });
  const payload = `"><script>alert(1)</script><img src=x onerror=alert(2)>`;
  await page.goto(`/prodi/cari?q=${encodeURIComponent(payload)}`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  expect(alerted).toBe(false);
  expect(await page.locator("img[src=x]").count()).toBe(0);
});

test("callbackUrl login tidak bisa diarahkan ke situs luar", async ({ page }) => {
  await page.goto("/login?callbackUrl=https://evil.example.com/");
  const hrefs = await page.$$eval("form", (fs) => fs.map((f) => f.outerHTML).join(""));
  expect(hrefs).not.toContain("evil.example.com");
});

test("formulir publik menolak isian kosong & data rusak", async ({ request }) => {
  const bad = await request.post("/api/formulir/tidak-ada", { data: {} });
  expect(bad.status()).toBe(404);
  const junk = await request.post("/api/formulir/kontak", {
    data: "bukan-json",
    headers: { "content-type": "application/json" },
  });
  expect([400, 404, 429]).toContain(junk.status());
});

test("login dengan kata sandi salah ditolak", async ({ page }) => {
  await page.goto("/login");
  await page.getByText("Tidak bisa pakai Google?").click();
  await page.fill("input[type=email]", "orang-asing@example.com");
  await page.fill("input[type=password]", "salah-sekali");
  await page.click("button[type=submit]");
  await page.waitForLoadState("load");
  await page.waitForTimeout(1000);
  expect(page.url()).not.toContain("/dashboard");
  const res = await page.request.get("/dashboard", { maxRedirects: 0 });
  expect([302, 307, 308]).toContain(res.status());
});
