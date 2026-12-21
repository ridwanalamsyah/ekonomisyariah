import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { withoutSessionCookie } from "./switch-account";

const cookie = "__Secure-authjs.session-token=lama; __Secure-authjs.pkce.code_verifier=v; authjs.session-token.0=x; lain=1";

test("callback Google: cookie sesi lama dibuang, cookie OAuth lain tetap", () => {
  const req = new NextRequest("https://contoh.id/api/auth/callback/google?code=1", { headers: { cookie } });
  const out = withoutSessionCookie(req);
  assert.equal(out.headers.get("cookie"), "__Secure-authjs.pkce.code_verifier=v; lain=1");
  assert.equal(out.nextUrl.searchParams.get("code"), "1");
});

test("rute auth lain dan login kata sandi tidak diubah", () => {
  for (const path of ["/api/auth/session", "/api/auth/callback/credentials", "/api/auth/signout"]) {
    const req = new NextRequest(`https://contoh.id${path}`, { headers: { cookie } });
    assert.equal(withoutSessionCookie(req), req);
  }
});
