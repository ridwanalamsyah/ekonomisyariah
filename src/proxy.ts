/**
 * Next.js 16 Proxy (formerly Middleware) — login gate.
 *
 * Forces every route through `/login` when the user is not authenticated,
 * except a small allowlist of public surfaces:
 *
 *   - `/login` itself
 *   - `/bio` (public Linktree-style page)
 *   - `/` → website publik prodi (di-rewrite ke `/prodi`); CMS ada di `/dashboard`
 *   - `/prodi` (public program-study website + berita)
 *   - `/api/auth/*` (NextAuth handlers + health probe)
 *   - `/api/bio` GET only (public read of bio config)
 *   - `/api/holidays` (public read of calendar)
 *   - `/manifest.webmanifest`, `/sw.js`, static favicon/icons
 *
 * Note: Proxy defaults to the Node.js runtime in Next.js 16, so the database
 * session adapter from Auth.js works here without any special handling.
 */

import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";
import { authSecret } from "@/auth";

const PUBLIC_PREFIXES = [
  "/login",
  "/bio",
  "/prodi",
  "/api/auth",
  "/api/holidays",
  // Endpoint cron memverifikasi CRON_SECRET / sesi admin sendiri.
  "/api/cron",
  // Formulir publik & penghitung kunjungan website.
  "/api/formulir",
  "/api/views",
  "/verifikasi",
  "/link",
  "/manifest",
  "/robots.txt",
  "/sitemap.xml",
  "/sw",
  "/icon-",
];

function isPublic(pathname: string, method: string): boolean {
  for (const prefix of PUBLIC_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) return true;
  }
  // /api/bio is public on GET only — writes go through admin check inside the route.
  if (pathname === "/api/bio" && method === "GET") return true;
  return false;
}

/** Tautan pendek publik, mis. untuk bio Instagram jurusan. */
const SHORT_LINKS: Record<string, string> = {
  "/skripsi": "/prodi/skripsi",
  "/beasiswa": "/prodi/beasiswa",
  "/unduhan": "/prodi/layanan#unduhan",
  "/agenda": "/prodi/kalender#agenda",
  "/cms": "/dashboard",
  "/link": "/prodi/link",
  "/verifikasi": "/prodi/verifikasi",
  "/kamus": "/prodi/kamus",
  "/zakat": "/prodi/alat/zakat",
  "/formulir": "/prodi/layanan#formulir",
  // Halaman lama yang digabung atau dihapus (Oktober 2026).
  "/prodi/agenda": "/prodi/kalender#agenda",
  "/prodi/unduhan": "/prodi/layanan#unduhan",
  "/prodi/formulir": "/prodi/layanan#formulir",
  "/prodi/forum": "/prodi/layanan#faq",
  "/prodi/formulir/konsultasi": "/prodi/layanan#faq",
  "/prodi/formulir/alumni": "/prodi/karier",
  "/prodi/formulir/mentoring": "/prodi/karier",
  "/alumni": "/prodi/alumni",
  "/prodi/data": "/prodi/mutu#data",
  "/prodi/media": "/prodi/galeri",
  "/prodi/wisuda": "/prodi/kemahasiswaan",
  "/prodi/karya": "/prodi/kemahasiswaan",
  "/prodi/alat/kuis": "/prodi/akademik",
  "/prodi/alat/kelulusan": "/prodi/akademik",
  "/prodi/alat/akad": "/prodi/alat",
};

/**
 * Cukup MEMBACA token sesi (tanpa menulis cookie). Pembungkus `auth()` dulu
 * memperbarui cookie di setiap permintaan, termasuk prefetch halaman yang masih
 * berjalan saat pengguna menekan "Keluar" — balasannya menghidupkan lagi sesi
 * yang baru dihapus. Perpanjangan sesi tetap lewat /api/auth/session.
 */
async function hasSession(req: NextRequest): Promise<boolean> {
  const secureCookie = [...req.cookies.getAll()].some((c) => c.name.startsWith("__Secure-authjs.session-token"));
  try {
    return Boolean(await getToken({ req, secret: authSecret, secureCookie }));
  } catch {
    return false;
  }
}

export default async function proxy(req: NextRequest) {
  const { nextUrl, method } = req;
  const path = nextUrl.pathname;

  // Domain utama langsung membuka website prodi; alamat /prodi dirapikan ke /.
  // Penanda agar permintaan hasil rewrite tidak dialihkan balik ke "/" (loop
  // redirect di server mandiri/`next start`, yang menjalankan proxy dua kali).
  if (path === "/") {
    const headers = new Headers(req.headers);
    headers.set("x-eksyar-home", "1");
    return NextResponse.rewrite(new URL("/prodi" + nextUrl.search, nextUrl), { request: { headers } });
  }
  if (path === "/prodi" && !req.headers.get("x-eksyar-home"))
    return NextResponse.redirect(new URL("/" + nextUrl.search, nextUrl), 308);
  // /verifikasi/KODE (dari QR sertifikat) dan formulir cek kode.
  if (path === "/verifikasi/cek") {
    const kode = (nextUrl.searchParams.get("kode") ?? "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    return NextResponse.redirect(new URL(`/prodi/verifikasi/${kode || ""}`, nextUrl));
  }
  if (path.startsWith("/verifikasi/")) return NextResponse.rewrite(new URL(`/prodi${path}`, nextUrl));
  const short = SHORT_LINKS[path.replace(/\/$/, "")];
  if (short) return NextResponse.redirect(new URL(short + nextUrl.search, nextUrl), 308);

  if (isPublic(path, method)) return;
  if (await hasSession(req)) return;

  // Send the user to /login with a callbackUrl so they bounce back after sign-in.
  const url = new URL("/login", nextUrl);
  url.searchParams.set("callbackUrl", path + nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  // /api/auth/* tidak lewat proxy: pembungkus auth() memperbarui cookie sesi di
  // setiap permintaan, sehingga penghapusan cookie saat "Keluar" tertimpa token
  // baru dan pengguna tidak benar-benar keluar.
  // Run on every route except Next.js internals and static assets.
  matcher: [
    "/((?!api/auth/|_next/static|_next/image|_next/data|favicon\\.ico|(?!api/).*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|otf|css|js|map)$).*)",
  ],
};
