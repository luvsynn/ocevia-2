import { guard, json } from "@/lib/guard"
import { db } from "@/lib/ocean"
import { env } from "@/lib/env"
import { check, field, Rule } from "../../../../../shared/model"
export async function POST(req: Request) {
  const g = await guard(req, true)
  if (g.res) return g.res
  try {
    const p = await req.json(),
      client = db(),
      actor = g.session.id,
      owner = actor === env.adminIds()[0]
    const users = () => client.from("ocevia_users"),
      groups = () => client.from("ocevia_groups"),
      admins = () => client.from("ocevia_admins")
    if (p.action !== "read") {
      const id = field(p.id)
      check(/^\d+$/.test(id))
      const action = field(p.action)
      if (action === "resolve") {
        const { error } = await client.from("ocevia_inbox").update({ resolved: true }).eq("id", id)
        check(!error)
      } else if (action === "admin") {
        check(owner && !env.adminIds().includes(id) && /^\d{15,22}$/.test(id))
        const result = p.grant ? await admins().insert({ id }) : await admins().delete().eq("id", id)
        check(!result.error, "Could not update access.")
      } else if (action === "customer") {
        const { error } = await users()
          .update({ suspended: !!p.suspended })
          .eq("id", id)
          .select()
          .single()
        check(!error)
      } else {
        check(action === "workspace" && [0, 1, 2].includes(p.plan))
        const flags = [
          "Activity",
          "Sessions",
          "Ranking",
          "Moderation",
          "Applications",
          "Automation",
          "Analytics",
          "Sync",
        ]
        const { error } = await groups()
          .update({
            plan: p.plan,
            expires: p.expires || null,
            disabled: flags.filter((x) => p.disabled.includes(x)),
            suspended: !!p.suspended,
            version: Number(p.version) + 1,
            updated: new Date().toISOString(),
          })
          .eq("version", p.version)
          .eq("id", id)
          .select("id")
          .single()
        check(!error, "Workspace changed. Reload and retry.")
      }
      const { error } = await client
        .from("ocevia_audit")
        .insert({ actor, action: JSON.stringify(p).slice(0, 600), target: id })
      check(!error, "Saved, but the audit log failed.")
    }
    const [u, w, a, l, b, inbox] = await Promise.all([
      users().select("*", { count: "exact" }).order("name"),
      groups()
        .select("id,name,owner,plan,expires,disabled,suspended,updated,version,guild", {
          count: "exact",
        })
        .order("updated", { ascending: false }),
      admins().select(),
      client.from("ocevia_audit").select().order("created", { ascending: false }).limit(100),
      client.storage.getBucket("ocevia-evidence"),
      client.from("ocevia_inbox").select().eq("resolved", false).order("created").limit(100),
    ])
    check(!u.error && !w.error && !a.error && !l.error && !inbox.error, "Check the Supabase migration.")
    return json({
      owner,
      inbox: inbox.data,
      users: u.data,
      groups: w.data,
      admins: a.data,
      log: l.data,
      counts: [u.count, w.count],
      health: {
        Database: "Connected",
        Evidence: b.data && !b.data.public ? "Private" : "Check bucket",
        Discord: env.botToken() ? "Token configured" : "Missing token",
        Roblox: env.robloxClientId() ? "Client configured" : "Missing client",
      },
    })
  } catch (e) {
    return json({ error: e instanceof Rule ? e.message : "Platform request failed." }, 400)
  }
}
