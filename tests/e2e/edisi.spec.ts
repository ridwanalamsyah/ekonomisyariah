/** Edisi buletin: unggah banyak file Word sekaligus → terbit → tampil besar di website. */
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { HAS_LOGIN, LOGIN_EMAIL, LOGIN_PASSWORD } from "./pages";

test.skip(!HAS_LOGIN || Boolean(process.env.BASE_URL), "Hanya di server uji lokal (menerbitkan edisi contoh)");

const FIX = path.join(__dirname, "..", "fixtures", "buletin");

async function login(page: Page) {
  await page.goto("/login");
  await page.getByText("Tidak bisa pakai Google?").click();
  await page.fill("input[type=email]", LOGIN_EMAIL);
  await page.fill("input[type=password]", LOGIN_PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 60_000 });
}

test("unggah edisi dari beberapa file Word lalu terbit di website", async ({ page }) => {
  test.setTimeout(180_000);
  await login(page);
  await page.goto("/content");
  await page.getByRole("link", { name: /edisi buletin/i }).click();
  await page.getByRole("link", { name: /unggah edisi baru/i }).click();
  await page.waitForURL(/\/content\/edisi\/baru/);

  const tema = `Ekonomi Umat ${Date.now()}`;
  await page.getByLabel("Tema edisi").fill(tema);
  const nomor = await page.getByLabel("Nomor edisi").inputValue();

  // Server uji lokal tidak punya penyimpanan file (Vercel Blob): tiru unggahan foto.
  await page.route("**/api/media", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            media: { id: `med-uji-${Date.now()}`, url: "/prodi/arsip/al-esuinsgd.jpg", alt: "Foto naskah", tags: ["buletin"] },
          }),
        })
      : route.continue(),
  );
  await page.getByLabel("Pilih file naskah").setInputFiles([
    path.join(FIX, "01-zakat-produktif.docx"),
    path.join(FIX, "02-wakaf-uang.docx"),
  ]);
  const rows = page.getByTestId("edition-article");
  await expect(rows).toHaveCount(2, { timeout: 60_000 });

  // Judul & penulis terbaca dari naskah; foto di dalam Word ikut terunggah.
  await expect(page.getByLabel("Judul artikel 1")).toHaveValue("Zakat Produktif untuk UMKM Halal");
  await expect(page.getByLabel("Penulis artikel 1")).toHaveValue("Ahmad Fauzi");
  await expect(rows.nth(0)).toContainText("1 foto");
  await expect(page.getByLabel("Judul artikel 2")).toHaveValue("Wakaf Uang dan Pembiayaan Pendidikan");

  // Artikel 2 tanpa baris penulis: wajib diisi sebelum terbit.
  await page.getByRole("button", { name: "Terbitkan edisi" }).click();
  await expect(page.getByText(/Artikel 2: nama penulis wajib diisi/)).toBeVisible();
  await page.getByLabel("Penulis artikel 2").fill("Siti Rahmah");

  await page.getByRole("button", { name: "Terbitkan edisi" }).click();
  await page.waitForURL(/\/content\/edisi$/, { timeout: 60_000 });
  await expect(page.getByText(tema)).toBeVisible();

  // Website: halaman edisi berisi kedua artikel + penulisnya.
  await page.goto(`/prodi/buletin/edisi-${nomor}`);
  await expect(page.getByRole("heading", { level: 1, name: tema })).toBeVisible();
  await expect(page.getByText("Ahmad Fauzi")).toBeVisible();
  await expect(page.getByText("Siti Rahmah")).toBeVisible();

  // Artikel: subjudul, tebal, daftar, foto, dan label edisi tampil.
  await page.getByRole("link", { name: /Zakat Produktif untuk UMKM Halal/ }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Peran Lembaga Amil" })).toBeVisible();
  await expect(page.locator("article strong", { hasText: "Pendekatan ini" })).toBeVisible();
  await expect(page.locator("article li", { hasText: "Pendampingan usaha" })).toBeVisible();
  await expect(page.locator(".site-prose img")).toHaveCount(1);
  await expect(page.getByRole("link", { name: new RegExp(`Edisi ${nomor}: ${tema}`) })).toBeVisible();
  await expect(page.getByText("Ahmad Fauzi").first()).toBeVisible();

  // Beranda: bagian Buletin Mahasiswa menampilkan edisi terbaru.
  await page.goto("/");
  const section = page.locator("#buletin");
  await expect(section.getByRole("heading", { name: "Buletin Mahasiswa" })).toBeVisible();
  await expect(section.getByText(tema)).toBeVisible();
});
