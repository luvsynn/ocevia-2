import { getUserSession } from "@/lib/user-session"
import { json } from "@/lib/guard"
import {
  background,
  create,
  db,
  digest,
  directory,
  identity,
  load,
  run,
  actor,
  syncRole,
} from "@/lib/ocean"
import { access, check, enabled, field, Rule, totals, weekStart } from "../../../../shared/model"
import { env } from "@/lib/env"
export async function POST(req: Request) {
  try {
    const auth = req.headers.get("authorization") || ""
    const bot = !!process.env.BOT_SHARED_SECRET && auth === "Bearer " + process.env.BOT_SHARED_SECRET
    const game = auth.startsWith("Game ")
    if (!bot && !game)
      check(new URL(req.headers.get("origin") || "about:blank").host === req.headers.get("host"))
    check(Number(req.headers.get("content-length") || 0) < 4500000, "File too large.")
    const file = req.headers.get("content-type")?.startsWith("multipart") ? await req.formData() : null
    const p = file ? { action: "upload", group: file.get("group") } : await req.json()
    if (bot && p.action === "background")
      return json({ message: await background(String(p.cursor || "")) })
    let gid = String(p.group || ""),
      id = "",
      name = ""
    if (bot || game) {
      if (game) {
        check(/^\d+$/.test(gid) && p.action === "rank")
        const { r } = await load(gid)
        check(r.secret && r.secret === digest(auth.slice(5)))
        id = field(p.actor)
      } else {
        const { data: g } = await db()
          .from("ocevia_groups")
          .select("id")
          .eq("guild", field(p.guild))
          .single()
        check(g, "Connect this server in Ocevia first.")
        gid = g.id
        check(
          ["verify", "sync", "read", "shift", "schedule", "attendance", "case", "rank"].includes(
            p.action,
          ),
        )
      }
      const { data: u } = await db()
        .from("ocevia_users")
        .select()
        .eq(game ? "id" : "discord", game ? id : field(p.discord))
        .single()
      check(u && !u.suspended, "Sign in and link Discord at Ocevia first.")
      id = u.id
      name = u.name
      if (bot && ["sync", "verify"].includes(p.action)) {
        const m = await actor(id, name, gid),
          { w } = await load(gid)
        await run(gid, id, name, { action: "read" })
        if (enabled(w, "Sync")) await syncRole(w, m, u.discord)
        return json({ message: "Verified " + name + " • " + m.role })
      }
    } else {
      const a = await getUserSession()
      check(a, "Sign in again.")
      id = String(a.roblox.id)
      name = a.roblox.username
      if (p.action === "contact") {
        check(["Send feedback", "Send message", "Submit appeal"].includes(p.topic))
        const email = field(p.email, 254)
        check(email.includes("@"), "Enter your email.")
        const { error } = await db()
          .from("ocevia_inbox")
          .insert({
            actor: id,
            topic: p.topic,
            body: field(p.body, 4000),
            email,
            minute: Math.floor(Date.now() / 60000),
          })
        check(!error, "Could not save. Please wait one minute before sending again.")
        return json({ ok: true })
      }
      const u = await identity(id, name)
      if (p.action === "list")
        return json({ groups: await directory(id), discord: u.discord, client: env.clientId() })
    }
    check(/^\d{1,16}$/.test(gid))
    if (p.action === "create") await create(gid, id, name)
    if (file || p.action === "download") {
      const { workspace: w, me } = await run(gid, id, name, { action: "read" })
      const bucket = db().storage.from("ocevia-evidence")
      if (file) {
        check(enabled(w, "Moderation") && access(w, me).includes("moderate"))
        const f = file.get("file")
        check(
          f instanceof File &&
            f.size <= 4194304 &&
            ["image/png", "image/jpeg", "image/webp"].includes(f.type),
          "Choose a PNG, JPEG or WebP up to 4 MB.",
        )
        const path = gid + "/" + id + "/" + crypto.randomUUID()
        const { error } = await bucket.upload(path, f)
        check(!error, "Evidence upload failed.")
        return json({ path })
      }
      const c = w.cases.find((x) => x.id === p.id)
      check(c?.file)
      const { data } = await bucket.createSignedUrl(c.file, 60, { download: true })
      check(data)
      return json({ url: data.signedUrl })
    }
    const result = await run(
      gid,
      id,
      name,
      p.action === "create" ? { action: "read" } : p,
      game ? "game" : bot ? "discord" : "web",
    )
    if (bot || game) {
      const w = result.workspace,
        stats = totals(w, id, weekStart(Date.now()), Date.now())
      return json({
        message:
          result.warning ||
          (p.action === "read"
            ? name +
              " • " +
              result.me.role +
              " • " +
              stats.minutes +
              " min this week • " +
              stats.sessions +
              " sessions"
            : "Saved • " + w.log[0]?.text + (p.action === "schedule" ? " • " + w.events[0].id : "")),
      })
    }
    return json(result)
  } catch (e) {
    return json(
      {
        error: e instanceof Rule ? e.message : "Service unavailable. Check configuration or try again.",
      },
      400,
    )
  }
}
