/** Tampilan: tidak ada geser ke samping di HP, tablet, dan laptop. */
import { test, expect } from "@playwright/test";
import { ARTICLE_PAGES, PUBLIC_PAGES } from "./pages";

const SIZES = [
  { name: "HP", width: 360, height: 780 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1366, height: 860 },
];

for (const size of SIZES) {
  test.describe(`lebar ${size.name} (${size.width}px)`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });
    for (const path of [...PUBLIC_PAGES, ...ARTICLE_PAGES]) {
      test(path, async ({ page }) => {
        await page.goto(path, { waitUntil: "load" });
        const over = await page.evaluate(() => {
          const w = document.documentElement.clientWidth;
          const wide = [...document.querySelectorAll<HTMLElement>("body *")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.right > w + 1 && getComputedStyle(el).position !== "fixed";
            })
            .filter((el) => !el.closest("[data-marquee], .overflow-hidden, .overflow-x-auto, [aria-hidden=true]"))
            .slice(0, 3)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
          return { scroll: document.documentElement.scrollWidth - w, wide };
        });
        expect(over.scroll, `halaman melebar ke samping: ${over.wide.join(" | ")}`).toBeLessThanOrEqual(1);
      });
    }
  });
}
