import { createClient } from "@supabase/supabase-js"
import { createHash, randomBytes } from "node:crypto"
import {
  access,
  blocked,
  change,
  check,
  enabled,
  field,
  fresh,
  Input,
  Member,
  rankCheck,
  target,
  visible,
  Workspace,
} from "../../shared/model"
import { env } from "./env"
import { headshots } from "./roblox"
export const db = () => {
  check(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
    "Connect Supabase to enable workspaces.",
  )
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
export async function manual(id: string) {
  if (env.adminIds().includes(id)) return true
  if (!process.env.SUPABASE_URL) return false
  return !!(await db().from("ocevia_admins").select("id").eq("id", id).maybeSingle()).data
}
export const digest = (s: string) => createHash("sha256").update(s).digest("hex")
export async function remote(url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(8500) })
  check(r.ok, "Connected service returned " + r.status + ". Check permissions and retry.")
  return r.status === 204 ? {} : r.json()
}
type Group = { group: { id: number; name: string }; role: { rank: number; name: string } }
export const memberships = async (id: string): Promise<Group[]> =>
  (await remote("https://groups.roblox.com/v2/users/" + id + "/groups/roles")).data
const groupApi = (id: string) => "https://groups.roblox.com/v1/groups/" + id
export async function identity(id: string, name: string) {
  const { data, error } = await db()
    .from("ocevia_users")
    .upsert({ id, name }, { onConflict: "id", defaultToNull: false })
    .select()
    .single()
  check(!error, "Could not load your account. Check the Supabase migration.")
  check(!data.suspended, "Account suspended.")
  return data
}
export async function linkDiscord(id: string, name: string, discord: string | null) {
  await identity(id, name)
  const { error } = await db().from("ocevia_users").update({ discord }).eq("id", id)
  check(!error, "This Discord account may already be linked.")
}
export async function directory(id: string) {
  const groups = await memberships(id)
  if (!groups.length) return []
  const { data, error } = await db()
    .from("ocevia_groups")
    .select("id")
    .in(
      "id",
      groups.map((g) => g.group.id),
    )
  check(!error, "Workspace list unavailable.")
  return groups
    .map((g) => ({
      id: String(g.group.id),
      name: g.group.name,
      rank: g.role.rank,
      exists: data?.some((x) => x.id === String(g.group.id)),
    }))
    .filter((g) => g.exists || g.rank === 255)
}
export async function actor(id: string, name: string, gid: string) {
  const entry = (await memberships(id)).find((g) => String(g.group.id) === gid)
  check(entry, "You must belong to this Roblox group.")
  return { id, name, rank: entry.role.rank, role: entry.role.name }
}
export async function create(gid: string, id: string, name: string) {
  const group = await remote(groupApi(gid))
  check(
    String(group.owner?.userId) === id,
    "Only the current Roblox group owner can connect this group.",
  )
  const w = fresh(gid, group.name, id)
  w.members = [await actor(id, name, gid)]
  const { error } = await db()
    .from("ocevia_groups")
    .insert({ id: gid, name: w.name, owner: id, state: w })
  check(!error, "This workspace could not be created. Refresh your groups.")
}
export async function load(id: string) {
  const { data: r, error } = await db().from("ocevia_groups").select().eq("id", id).single()
  check(!error && !r.suspended, "Workspace unavailable.")
  const w: Workspace = r.state
  w.plan = r.expires && Date.parse(r.expires) <= Date.now() ? 0 : r.plan
  w.disabled = r.disabled
  w.keySet = !!r.secret
  return { w, r }
}
const discord = (path: string, init: RequestInit = {}) =>
  remote(env.discordApi() + path, {
    ...init,
    headers: { Authorization: "Bot " + env.botToken(), "Content-Type": "application/json" },
  })
export async function syncRole(w: Workspace, m: Member, discordId: string) {
  check(w.guild && enabled(w, "Sync"), "Role sync requires Harbor and a connected server.")
  const member = await discord("/guilds/" + w.guild + "/members/" + discordId)
  const roles = (await discord("/guilds/" + w.guild + "/roles")) as {
    id: string
    permissions: string
    managed: boolean
  }[]
  const mapped = w.roles.filter((r) => r.discord)
  const ids = new Set(mapped.map((r) => r.discord))
  for (const rid of ids) {
    const role = roles.find((r) => r.id === rid)
    check(
      role &&
        !role.managed &&
        rid !== w.guild &&
        (BigInt(role.permissions) & BigInt(8 | 32 | 268435456)) === BigInt(0),
      "Choose non-administrative Discord roles.",
    )
    const wanted = !blocked(w, m.id) && mapped.some((r) => r.rank === m.rank && r.discord === rid)
    if (wanted !== member.roles.includes(rid))
      await discord("/guilds/" + w.guild + "/members/" + discordId + "/roles/" + rid, {
        method: wanted ? "PUT" : "DELETE",
      })
  }
}
async function promote(w: Workspace, m: Member, p: Input) {
  const t = target(w, p.user),
    live = await actor(t.id, t.name, w.id),
    to = Number(p.rank)
  rankCheck(w, m, live, to)
  check(p.direction !== "promote" || to > live.rank, "Choose a higher rank.")
  check(p.direction !== "demote" || to < live.rank, "Choose a lower rank.")
  const key = process.env["ROBLOX_GROUP_KEY_" + w.id]
  check(key, "Ranking requires an approved group credential.")
  const headers = { "x-api-key": key, "Content-Type": "application/json" }
  const base = "https://apis.roblox.com/cloud/v2/groups/" + w.id
  const list = await remote(
    base + "/memberships?filter=" + encodeURIComponent("user == 'users/" + t.id + "'"),
    { headers },
  )
  const membership = list.groupMemberships?.find((x: { user: string }) => x.user === "users/" + t.id)
  const roles = await remote(groupApi(w.id) + "/roles")
  const role = roles.roles.find((x: { rank: number }) => x.rank === to)
  check(
    role && membership && /^groups\/\d+\/memberships\/[\w-]+$/.test(membership.path),
    "Check Roblox membership and target rank.",
  )
  await remote("https://apis.roblox.com/cloud/v2/" + membership.path + "?updateMask=role", {
    method: "PATCH",
    headers,
    body: JSON.stringify({ role: "groups/" + w.id + "/roles/" + role.id }),
  })
  t.rank = to
  t.role = role.name
  w.log.unshift({
    time: Date.now(),
    user: m.id,
    text: "Changed " + t.name + " from " + live.rank + " to " + to,
  })
}
export async function run(gid: string, id: string, name: string, p: Input, source = "web") {
  const { w, r } = await load(gid)
  const [m, group] = await Promise.all([actor(id, name, gid), remote(groupApi(gid))])
  check(String(group.owner?.userId) === w.owner, "Ownership changed. Contact Ocevia before continuing.")
  const owner = id === w.owner
  const staff = owner || w.roles.some((x) => x.rank === m.rank)
  const saved = w.members.find((x) => x.id === id)
  if (saved) Object.assign(saved, m)
  else w.members.push(m)
  if (p.action === "read") return { workspace: visible(w, m), me: m }
  check(staff || ["apply", "appeal"].includes(String(p.action)), "No staff role is mapped to your rank.")
  check(!blocked(w, id) || p.action === "appeal")
  let secret = r.secret,
    token = "",
    cursor = ""
  const log = (text: string) => w.log.unshift({ time: Date.now(), user: id, text })
  if (p.action === "refresh") {
    check(owner || access(w, m).includes("configure"))
    const page = await remote(
      groupApi(gid) +
        "/users?limit=100&sortOrder=Desc&cursor=" +
        encodeURIComponent(String(p.cursor || "")),
    )
    const avatars = await headshots(page.data.map((x: { user: { userId: number } }) => x.user.userId))
    for (const { user, role } of page.data) {
      const uid = String(user.userId),
        record = {
          id: uid,
          name: user.username,
          avatar: avatars[user.userId],
          rank: role.rank,
          role: role.name,
        }
      const old = w.members.find((x) => x.id === uid)
      if (old) Object.assign(old, record)
      else if (role.rank === 255 || w.roles.some((x) => x.rank === role.rank)) w.members.push(record)
    }
    cursor = page.nextPageCursor || ""
    if (!cursor) log("Synced staff directory")
  } else if (p.action === "key") {
    check(owner && enabled(w, "Ranking"))
    token = randomBytes(32).toString("hex")
    secret = digest(token)
    log("Rotated game key")
  } else if (p.action === "connect") {
    check(owner)
    const guild = String(p.guild),
      channel = String(p.channel || "")
    if (guild) {
      check(/^\d{15,22}$/.test(guild) && (!channel || /^\d{15,22}$/.test(channel)), "Check Discord IDs.")
      const server = await discord("/guilds/" + guild)
      const { data: u } = await db().from("ocevia_users").select("discord").eq("id", id).single()
      check(u?.discord && server.owner_id === u.discord, "Link the Discord server owner account first.")
      if (channel) check((await discord("/channels/" + channel)).guild_id === guild)
    }
    w.guild = guild
    w.channel = guild ? channel : ""
    log("Updated Discord connection")
  } else if (p.action === "rank") {
    check(enabled(w, "Ranking") && access(w, m).includes("rank"))
    const lock = gid + ":" + field(p.user)
    await db()
      .from("ocevia_locks")
      .delete()
      .eq("id", lock)
      .lt("created", new Date(Date.now() - 120000).toISOString())
    const { error } = await db().from("ocevia_locks").insert({ id: lock })
    check(!error, "A rank update is already running.")
    try {
      await promote(w, m, p)
      await db()
        .from("ocevia_audit")
        .insert({ actor: id, target: gid, action: source + " " + w.log[0].text })
    } finally {
      await db().from("ocevia_locks").delete().eq("id", lock)
    }
  } else {
    if (p.action === "case") {
      const t = target(w, p.user)
      Object.assign(t, await actor(t.id, t.name, gid))
      if (p.file)
        check(
          String(p.file).startsWith(gid + "/" + id + "/") &&
            /^[\d]+\/[\d]+\/[a-f0-9-]+$/.test(String(p.file)),
        )
    }
    change(w, m, p)
  }
  const { data, error } = await db()
    .from("ocevia_groups")
    .update({
      state: w,
      guild: w.guild || null,
      secret,
      version: r.version + 1,
      updated: new Date().toISOString(),
    })
    .eq("id", gid)
    .eq("version", r.version)
    .eq("suspended", false)
    .select("id")
  check(!error && data?.length, "Workspace changed. Refresh before continuing.")
  let warning = ""
  try {
    if (p.action === "schedule" && w.channel)
      await discord("/channels/" + w.channel + "/messages", {
        method: "POST",
        body: JSON.stringify({
          content: w.events[0].title + " • <t:" + Math.floor(w.events[0].time / 1000) + ":F>",
          allowed_mentions: { parse: [] },
        }),
      })
    if (p.action === "review" || p.action === "case") {
      const s = w.submissions.find((x) => x.id === p.id)
      const { data: u } = await db()
        .from("ocevia_users")
        .select("discord")
        .eq("id", p.action === "case" ? p.user : s?.user)
        .maybeSingle()
      if (u?.discord) {
        const dm = await discord("/users/@me/channels", {
          method: "POST",
          body: JSON.stringify({ recipient_id: u.discord }),
        })
        await discord("/channels/" + dm.id + "/messages", {
          method: "POST",
          body: JSON.stringify({
            content:
              w.name +
              " • " +
              (p.action === "case" ? "A staff case has been updated." : "Application " + s?.status) +
              " Open Ocevia for details.",
            allowed_mentions: { parse: [] },
          }),
        })
      }
    }
  } catch {
    warning = "Saved, but Discord delivery failed."
  }
  return { workspace: visible(w, m), me: m, token, cursor, warning }
}

// One workspace per pass. Keep Discord and Roblox requests bounded per invocation.
export async function background(cursor: string) {
  const [last, offset] = cursor.split(":")
  const { data } = await db()
    .from("ocevia_groups")
    .select("id")
    .not("guild", "is", null)
    .eq("suspended", false)
    .gt("plan", 0)
    .gte("id", last || "0")
    .order("id")
    .limit(1)
  if (!data?.length) return ""
  const gid = data[0].id,
    { w } = await load(gid)
  const next = gid + "~"
  if (!enabled(w, "Sync") || String((await remote(groupApi(gid))).owner?.userId) !== w.owner) return next
  const off = Number(offset) || 0
  const ids = w.members.slice(off, off + 6).map((m) => m.id)
  if (!ids.length) return next
  const { data: users } = await db()
    .from("ocevia_users")
    .select()
    .in("id", ids)
    .not("discord", "is", null)
  for (const user of users || []) {
    try {
      const g = (await memberships(user.id)).find((x) => String(x.group.id) === gid)
      const m = {
        id: user.id,
        name: user.name,
        rank: user.suspended ? 0 : g?.role.rank || 0,
        role: g?.role.name || "",
      }
      await syncRole(w, m, user.discord)
    } catch {
      console.warn("Discord sync pending for group", gid)
    }
  }
  return off + 6 < w.members.length ? gid + ":" + (off + 6) : next
}
