import { NextResponse } from "next/server"
import { randomBytes } from "crypto"
import { authorizeUrl } from "@/lib/discord"
import { loginConfigured, isProd } from "@/lib/env"
import { STATE_COOKIE, baseUrl, redirectUri } from "@/lib/oauth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const here = new URL(req.url)
  const base = baseUrl(req)
  if (!loginConfigured()) return NextResponse.redirect(`${base}/admin/login?error=config`)
  // Start on the canonical host so the state cookie is readable on the callback.
  const host = req.headers.get("host") ?? here.host
  if (new URL(base).host !== host) return NextResponse.redirect(`${base}/api/auth/discord/login`)
  const state = `admin.${randomBytes(24).toString("hex")}`
  const res = NextResponse.redirect(authorizeUrl(redirectUri(req), state,"identify"))
  res.cookies.set(STATE_COOKIE, state, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/api/auth/discord", maxAge: 600 })
  return res
}
