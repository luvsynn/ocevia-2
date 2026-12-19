import { env } from "./env"

export type DiscordUser = { id: string; username: string; global_name?: string | null; avatar?: string | null }

export function avatarUrl(u: { id: string; avatar?: string | null }) {
  if (u.avatar) return `${env.discordCdn()}/avatars/${u.id}/${u.avatar}.png?size=128`
  return `${env.discordCdn()}/embed/avatars/${Number((BigInt(u.id) >> BigInt(22)) % BigInt(6))}.png`
}

export function authorizeUrl(redirectUri: string, state: string, scope = "identify guilds") {
  const q = new URLSearchParams({
    client_id: env.clientId(), response_type: "code", redirect_uri: redirectUri,
    scope, state, prompt: "none",
  })
  return `${env.discordAuthorize()}?${q}`
}

async function dj<T>(url: string, init: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error(`Discord ${r.status}`)
  return r.json() as Promise<T>
}

export async function exchangeCode(code: string, redirectUri: string): Promise<string> {
  const body = new URLSearchParams({
    client_id: env.clientId(), client_secret: env.clientSecret(), grant_type: "authorization_code", code, redirect_uri: redirectUri,
  })
  const j = await dj<{ access_token: string }>(`${env.discordApi()}/oauth2/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body,
  })
  return j.access_token
}

export const fetchUser = (token: string) => dj<DiscordUser>(`${env.discordApi()}/users/@me`, { headers: { Authorization: `Bearer ${token}` } })

export type DiscordLookup =
  | { ok: true; verified: true; username: string; id: string; displayName?: string; avatar: string }
  | { ok: true; verified: false; username: string }
  | { ok: false; error: string }

/** Finds a server member by exact username. Needs the bot token + Server Members Intent. */
export async function lookupDiscord(raw: string): Promise<DiscordLookup> {
  const username = raw.trim().replace(/^@/, "").toLowerCase()
  if (!/^[a-z0-9_.]{2,32}$/.test(username)) return { ok: false, error: "Discord usernames are 2–32 letters, numbers, dots or underscores." }
  if (!env.botToken() || !env.guildId()) return { ok: true, verified: false, username }
  try {
    const list = await dj<{ user: DiscordUser; nick?: string | null }[]>(
      `${env.discordApi()}/guilds/${env.guildId()}/members/search?query=${encodeURIComponent(username)}&limit=10`,
      { headers: { Authorization: `Bot ${env.botToken()}` } })
    const m = list.find(x => x.user.username.toLowerCase() === username)
    if (!m) return { ok: false, error: "No one in the Discord server has that username. They need to join the server first." }
    return { ok: true, verified: true, username: m.user.username, id: m.user.id, displayName: m.nick ?? m.user.global_name ?? undefined, avatar: avatarUrl(m.user) }
  } catch {
    return { ok: false, error: "Couldn't reach Discord. Check the bot token, server ID and Server Members Intent on the Connections tab." }
  }
}
