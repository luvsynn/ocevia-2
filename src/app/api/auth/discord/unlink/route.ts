import {linkDiscord} from "@/lib/ocean"
import { json } from "@/lib/guard"
import { createUserSession, getUserSession } from "@/lib/user-session"

export async function POST(req: Request) {
  const origin = req.headers.get("origin")
  if (!origin || new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return json({ error: "Blocked." }, 403)
  const a = await getUserSession(); if (!a) return json({ error: "Please sign in again." }, 401)
  if(process.env.SUPABASE_URL)await linkDiscord(String(a.roblox.id),a.roblox.username,null)
  await createUserSession({ roblox: a.roblox })
  return json({ ok: true })
}
