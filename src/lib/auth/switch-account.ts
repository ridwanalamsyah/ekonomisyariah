/**
 * Saat kembali dari Google (callback OAuth), cookie sesi lama dibuang dulu.
 * Tanpa ini, bila masih ada sesi akun lain (mis. akun penulis), Auth.js
 * mencoba MENAUTKAN akun Google ke akun yang sedang aktif dan menolak dengan
 * ?error=OAuthAccountNotLinked. Dengan dibuang, perilakunya menjadi "ganti
 * akun": pengguna masuk sebagai pemilik akun Google tersebut.
 */
import { NextRequest } from "next/server";

const SESSION_COOKIE = /^(__Secure-)?authjs\.session-token(\.\d+)?$/;

export function withoutSessionCookie(req: NextRequest): NextRequest {
  const path = req.nextUrl.pathname;
  if (!path.startsWith("/api/auth/callback/") || path.endsWith("/credentials")) return req;
  const cookies = req.headers.get("cookie");
  if (!cookies) return req;
  const all = cookies.split(";").map((c) => c.trim()).filter(Boolean);
  const kept = all.filter((c) => !SESSION_COOKIE.test(c.split("=")[0]));
  if (kept.length === all.length) return req;
  const headers = new Headers(req.headers);
  if (kept.length) headers.set("cookie", kept.join("; "));
  else headers.delete("cookie");
  const init: ConstructorParameters<typeof NextRequest>[1] & { duplex?: "half" } = { method: req.method, headers };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = req.body;
    init.duplex = "half";
  }
  return new NextRequest(req.url, init);
}
