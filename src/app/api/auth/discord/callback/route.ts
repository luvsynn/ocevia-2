import {manual,linkDiscord} from "@/lib/ocean"
import { NextResponse } from "next/server"
import { audit } from "@/lib/audit"
import { createSession } from "@/lib/auth"
import { avatarUrl, exchangeCode, fetchUser } from "@/lib/discord"
import { loginConfigured } from "@/lib/env"
import { createUserSession, getUserSession } from "@/lib/user-session"
import { STATE_COOKIE, baseUrl, redirectUri } from "@/lib/oauth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const base = baseUrl(req)
  const to = (path: string) => {
    const r = NextResponse.redirect(`${base}${path}`)
    r.cookies.set(STATE_COOKIE, "", { path: "/api/auth/discord", maxAge: 0 })
    return r
  }
  const q = new URL(req.url).searchParams
  if (q.get("error")) return to(q.get("state")?.startsWith("link.") ? "/workspaces?discord=cancelled" : "/admin/login?error=cancelled")
  const cookie0 = req.headers.get("cookie")?.split(/;\s*/).find(c => c.startsWith(`${STATE_COOKIE}=`))?.split("=")[1]
  const cookie = cookie0
  const link = !!cookie?.startsWith("link.")
  const fail = (e: string) => to(link ? `/workspaces?discord=${e === "state" ? "expired" : "error"}` : `/admin/login?error=${e}`)
  if (!loginConfigured()) return fail("config")
  const code = q.get("code")
  if (!code || !cookie || cookie !== q.get("state")) return fail("state")
  if (link) {
    try {
      const me = await getUserSession()
      if (!me) return to("/login")
      const u = await fetchUser(await exchangeCode(code, redirectUri(req)))
      if(process.env.SUPABASE_URL)await linkDiscord(String(me.roblox.id),me.roblox.username,u.id)
      await createUserSession({ ...me, discord: { id: u.id, username: u.username, avatar: avatarUrl(u) } })
      return to("/workspaces?discord=linked")
    } catch { return fail("discord") }
  }
  try {
    const token = await exchangeCode(code, redirectUri(req))
    const user = await fetchUser(token)
    if (!(await manual(user.id))) return to("/admin/login?error=denied")
    const me = { id: user.id, name: user.global_name || user.username, avatar: avatarUrl(user) }
    await createSession(me)
    await audit(me, "Signed in to the admin desk")
    return to("/admin")
  } catch {
    return to("/admin/login?error=discord")
  }
}
