/** Link checker: semua tautan internal dari halaman publik tidak rusak. */
import { test, expect } from "@playwright/test";
import { ARTICLE_PAGES, PUBLIC_PAGES } from "./pages";

test("tidak ada tautan internal yang rusak", async ({ page, request, baseURL }) => {
  test.setTimeout(300_000);
  const origin = new URL(baseURL!).origin;
  const found = new Map<string, string>(); // url → halaman asal
  for (const path of [...PUBLIC_PAGES, ...ARTICLE_PAGES]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const h of hrefs) {
      const u = new URL(h);
      if (u.origin !== origin || u.pathname.startsWith("/api/auth")) continue;
      u.hash = "";
      if (!found.has(u.href)) found.set(u.href, path);
    }
  }
  const broken: string[] = [];
  const urls = [...found.keys()];
  for (let i = 0; i < urls.length; i += 8) {
    await Promise.all(
      urls.slice(i, i + 8).map(async (u) => {
        const res = await request.get(u, { maxRedirects: 5, failOnStatusCode: false });
        if (res.status() >= 400) broken.push(`${res.status()} ${u.replace(origin, "")} (di ${found.get(u)})`);
      }),
    );
  }
  console.log(`dicek ${urls.length} tautan internal`);
  expect(broken, broken.join("\n")).toEqual([]);
});
