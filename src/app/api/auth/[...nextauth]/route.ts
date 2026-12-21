/**
 * Auth.js HTTP handlers (sign-in/out, callback, session). Next.js 16 routes
 * the dynamic `[...nextauth]` segment here. Callback OAuth mengabaikan sesi
 * lama (lihat switch-account) agar ganti akun tidak gagal OAuthAccountNotLinked.
 */
import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { withoutSessionCookie } from "@/lib/auth/switch-account";

export const GET = (req: NextRequest) => handlers.GET(withoutSessionCookie(req));
export const POST = (req: NextRequest) => handlers.POST(withoutSessionCookie(req));
