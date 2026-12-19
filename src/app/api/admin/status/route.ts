import { guard, json } from "@/lib/guard"
import { adminRuleConfigured, env, loginConfigured, robloxLoginConfigured } from "@/lib/env"
import { redirectUri } from "@/lib/oauth"
import { pingStorage, storageKind } from "@/lib/store"

export const dynamic = "force-dynamic"
type Check = { id: string; label: string; ok: boolean; detail: string }

export async function GET(req: Request) {
  const g = await guard(req); if ("res" in g) return g.res
  const checks: Check[] = []
  const add = (id: string, label: string, ok: boolean, detail: string) => checks.push({ id, label, ok, detail })

  add("login", "Discord login", loginConfigured(),
    loginConfigured() ? "Client ID, secret and AUTH_SECRET are set." : "Set DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET and an AUTH_SECRET of 32+ characters.")
  add("admin", "Admin rule", adminRuleConfigured(),
    adminRuleConfigured() ? "Manual administrator access configured." : "Set ADMIN_DISCORD_IDS.")

  add("rbxlogin", "Roblox sign-in (guests)", robloxLoginConfigured(),
    robloxLoginConfigured() ? "Roblox client ID and secret are set." : "Set ROBLOX_CLIENT_ID and ROBLOX_CLIENT_SECRET so guests can sign up. Add the callback address shown below in your Roblox OAuth app.")

  if (!env.botToken() || !env.guildId()) {
    add("bot", "Discord bot lookups", false, "Optional. Without DISCORD_BOT_TOKEN the Discord username is saved as typed, without an avatar or profile link.")
  } else {
    try {
      const r = await fetch(`${env.discordApi()}/guilds/${env.guildId()}/members/search?query=a&limit=1`, { headers: { Authorization: `Bot ${env.botToken()}` }, cache: "no-store", signal: AbortSignal.timeout(8000) })
      add("bot", "Discord bot lookups", r.ok,
        r.ok ? "The bot can search your server's members." :
        r.status === 403 ? "The bot is in the server but is missing permission. Enable Server Members Intent in the Discord developer portal." :
        r.status === 401 ? "The bot token was rejected." : r.status === 404 ? "The bot isn't in that server, or the server ID is wrong." : `Discord answered ${r.status}.`)
    } catch { add("bot", "Discord bot lookups", false, "Couldn't reach Discord.") }
  }

  try {
    const r = await fetch(`${env.robloxUsers()}/v1/usernames/users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usernames: ["Roblox"], excludeBannedUsers: true }), cache: "no-store", signal: AbortSignal.timeout(8000) })
    add("roblox", "Roblox lookups", r.ok, r.ok ? "Roblox profiles can be looked up." : `Roblox answered ${r.status}.`)
  } catch { add("roblox", "Roblox lookups", false, "Couldn't reach Roblox.") }

  const kind = storageKind()
  try {
    await pingStorage()
    add("storage", "Team storage", kind !== "none",
      kind === "kv" ? "Connected to Upstash Redis." : kind === "file" ? "Using a local file. Fine for testing, but it resets on Vercel. Connect Upstash Redis." : "Not connected. Add Upstash Redis in Vercel → Storage.")
  } catch { add("storage", "Team storage", false, "Upstash Redis is set but didn't answer. Check the URL and token.") }

  return json({ checks, redirectUri: redirectUri(req), robloxRedirectUri: redirectUri(req).replace("/discord/", "/roblox/"), storage: kind })
}
