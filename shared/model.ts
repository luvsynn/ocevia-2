export const plans = ["Shore", "Harbor", "Open Sea"]
export const rights = ["host", "moderate", "review", "rank", "configure"] as const
export type Right = (typeof rights)[number]
export type Member = { id: string; name: string; rank: number; role: string; avatar?: string }
export type Question = {
  text: string
  section: string
  required: boolean
  options: string[]
  key: string
}
export type Workspace = {
  id: string
  name: string
  owner: string
  plan: number
  members: Member[]
  roles: {
    rank: number
    name: string
    rights: Right[]
    minutes: number
    sessions: number
    discord: string
  }[]
  shifts: { user: string; start: number; end: number }[]
  events: {
    id: string
    title: string
    host: string
    time: number
    attendees: string[]
    closed: boolean
  }[]
  cases: {
    id: string
    user: string
    by: string
    type: string
    reason: string
    time: number
    file: string
    appeal: string
    resolution: string
  }[]
  forms: {
    id: string
    title: string
    questions: Question[]
    pass: number
    cooldown: number
    open: boolean
  }[]
  submissions: {
    id: string
    user: string
    form: string
    time: number
    answers: string[]
    score: number | null
    status: string
  }[]
  log: { time: number; user: string; text: string }[]
  guild: string
  channel: string
  limit: number
  disabled: string[]
  keySet: boolean
}
export type Input = Record<string, unknown>
export const fresh = (id: string, name: string, owner: string): Workspace => ({
  id,
  name,
  owner,
  plan: 0,
  members: [],
  roles: [],
  shifts: [],
  events: [],
  cases: [],
  forms: [],
  submissions: [],
  log: [],
  guild: "",
  channel: "",
  limit: 0,
  disabled: [],
  keySet: false,
})
export function check(ok: unknown, message = "You do not have access to this action."): asserts ok {
  if (!ok) throw new Rule(message)
}
export class Rule extends Error {}
export function field(v: unknown, max = 180) {
  check(typeof v === "string" && v.trim() && v.length <= max, "Check required fields and length.")
  return v.trim()
}
function num(v: unknown, max: number, min = 0) {
  const n = Number(v)
  check(
    Number.isSafeInteger(n) && n >= min && n <= max,
    "Enter a number between " + min + " and " + max + ".",
  )
  return n
}
export function access(w: Workspace, m: Member) {
  if (m.id === w.owner) return [...rights]
  if (blocked(w, m.id)) return []
  return w.roles.find((r) => r.rank === m.rank)?.rights ?? []
}
export function blocked(w: Workspace, id: string) {
  return w.cases.some(
    (c) =>
      c.user === id && ["Suspension", "Termination"].includes(c.type) && c.resolution !== "Overturned",
  )
}
export function weekStart(now: number) {
  const d = new Date(now)
  d.setUTCHours(0, 0, 0, 0)
  return +d - ((d.getUTCDay() + 6) % 7) * 86400000
}
export function totals(w: Workspace, id: string, from: number, to: number) {
  const minutes = Math.floor(
    w.shifts
      .filter((s) => s.user === id)
      .reduce((n, s) => n + Math.max(0, Math.min(s.end || to, to) - Math.max(from, s.start)), 0) / 60000,
  )
  const sessions = w.events.filter(
    (e) => e.closed && e.time >= from && e.time <= to && (e.host === id || e.attendees.includes(id)),
  ).length
  return { minutes, sessions }
}
export function enabled(w: Workspace, feature: string) {
  return (
    !w.disabled.includes(feature) &&
    w.plan >=
      (["Ranking", "Automation"].includes(feature)
        ? 2
        : ["Moderation", "Analytics", "Applications", "Sync"].includes(feature)
          ? 1
          : 0)
  )
}
export function target(w: Workspace, id: unknown) {
  const t = w.members.find((m) => m.id === id)
  check(t, "Refresh the staff directory and select a member.")
  return t
}
export function rankCheck(w: Workspace, m: Member, t: Member, to: number) {
  check(enabled(w, "Ranking") && access(w, m).includes("rank"))
  check(
    t.id !== m.id &&
      t.id !== w.owner &&
      t.rank < m.rank &&
      Number.isInteger(to) &&
      to > 0 &&
      to < m.rank &&
      to !== t.rank,
    "Choose another member and a different rank below your own.",
  )
}
export function change(w: Workspace, m: Member, p: Input, now = Date.now()) {
  const can = access(w, m),
    id = m.id,
    uid = crypto.randomUUID(),
    owner = id === w.owner
  const allow = (r: Right) => check(can.includes(r))
  const feature = (f: string) => check(enabled(w, f), "This feature is unavailable on your workspace.")
  const subject = () => target(w, p.user)
  const audit = (text: string) => w.log.unshift({ time: now, user: id, text })
  check(owner || !blocked(w, id) || p.action === "appeal", "Staff access is suspended.")
  switch (p.action) {
    case "shift": {
      feature("Activity")
      const open = w.shifts.find((s) => s.user === id && !s.end)
      if (p.start) {
        check(!open, "Already on shift.")
        w.shifts.unshift({ user: id, start: now, end: 0 })
        audit("Started a shift")
      } else {
        check(open, "No active shift.")
        open.end = now
        audit("Ended a shift")
      }
      break
    }
    case "schedule": {
      feature("Sessions")
      allow("host")
      const title = field(p.title, 90)
      w.events.unshift({
        id: uid,
        host: id,
        title,
        time: num(p.time, now + 31536000000, now - 60000),
        attendees: [],
        closed: false,
      })
      audit("Scheduled " + title)
      break
    }
    case "attendance": {
      feature("Sessions")
      allow("host")
      const e = w.events.find((e) => e.id === p.id)
      check(
        e && e.host === id && !e.closed && now >= e.time,
        "Only the host can close a session after it starts.",
      )
      check(Array.isArray(p.attendees))
      e.attendees = [...new Set(p.attendees.map((x) => target(w, x).id))]
      e.closed = true
      audit("Confirmed attendance for " + e.title)
      break
    }
    case "role": {
      check(owner)
      const rank = num(p.rank, 254, 1)
      const previous = w.roles.find((x) => x.rank === rank)
      const role = {
        rank,
        name: field(p.name, 60),
        rights: rights.filter((r) => Array.isArray(p.rights) && p.rights.includes(r)),
        minutes: num(p.minutes, 10080),
        sessions: num(p.sessions, 100),
        discord: String(p.discord || ""),
      }
      if (!enabled(w, "Analytics")) {
        role.minutes = previous?.minutes || 0
        role.sessions = previous?.sessions || 0
      }
      if (!enabled(w, "Sync")) role.discord = previous?.discord || ""
      check(!role.discord || /^\d{15,22}$/.test(role.discord), "Invalid Discord role ID.")
      w.roles = w.roles.filter((r) => r.rank !== rank)
      if (!p.remove) w.roles.push(role)
      audit("Updated rank " + rank)
      break
    }
    case "policy":
      check(owner)
      feature("Automation")
      w.limit = num(p.limit, 100)
      audit("Updated strike policy")
      break
    case "case": {
      feature("Moderation")
      allow("moderate")
      const t = subject(),
        type = field(p.type)
      check(
        t.id !== id &&
          t.id !== w.owner &&
          m.rank > t.rank &&
          ["Warning", "Strike", "Suspension", "Demotion", "Termination"].includes(type),
      )
      const add = (kind: string, reason: string, file = "") => {
        w.cases.unshift({
          id: crypto.randomUUID(),
          user: t.id,
          by: id,
          time: now,
          type: kind,
          reason,
          file,
          appeal: "",
          resolution: "",
        })
        if (["Suspension", "Termination"].includes(kind))
          w.shifts.filter((s) => s.user === t.id && !s.end).forEach((s) => (s.end = now))
      }
      add(type, field(p.reason, 3000), String(p.file || ""))
      if (
        type === "Strike" &&
        enabled(w, "Automation") &&
        w.limit &&
        w.cases.filter((c) => c.user === t.id && c.type === "Strike" && c.resolution !== "Overturned")
          .length >= w.limit &&
        !blocked(w, t.id)
      )
        add("Suspension", "Automatic strike threshold reached")
      audit("Recorded " + type + " for " + t.name)
      break
    }
    case "appeal":
    case "resolve": {
      feature("Moderation")
      const c = w.cases.find((c) => c.id === p.id)
      check(c)
      if (p.action === "appeal") {
        check(c.user === id && !c.appeal && !c.resolution)
        c.appeal = field(p.text, 3000)
      } else {
        allow("moderate")
        check(c.user !== id && !c.resolution && m.rank > target(w, c.user).rank)
        c.resolution = p.overturn ? "Overturned" : "Upheld"
      }
      audit("Updated a case")
      break
    }
    case "publish": {
      feature("Applications")
      allow("review")
      check(
        Array.isArray(p.questions) && p.questions.length && p.questions.length <= 50,
        "Add 1–50 questions.",
      )
      const questions = p.questions.map((q) => {
        check(q && Array.isArray(q.options) && q.options.length <= 20)
        const options: string[] = q.options.map((o: unknown) => field(o))
        check(!q.key || options.includes(q.key), "Correct answers must match a choice.")
        return {
          text: field(q.text, 500),
          required: !!q.required,
          section: String(q.section || "").slice(0, 100),
          options,
          key: String(q.key || ""),
        }
      })
      w.forms.unshift({
        id: uid,
        title: field(p.title),
        questions,
        pass: num(p.pass, 100),
        cooldown: num(p.cooldown, 8760),
        open: true,
      })
      audit("Published an application")
      break
    }
    case "toggle":
    case "apply": {
      feature("Applications")
      const f = w.forms.find((f) => f.id === p.id)
      check(f)
      if (p.action === "toggle") {
        allow("review")
        f.open = !f.open
        audit("Changed application availability")
        break
      }
      check(f.open && Array.isArray(p.answers))
      const a = p.answers
      check(
        !w.submissions.some(
          (s) =>
            s.user === id &&
            s.form === f.id &&
            (s.status === "Pending" || now - s.time < f.cooldown * 3600000),
        ),
        "A submission is pending or on cooldown.",
      )
      let correct = 0,
        count = 0
      const answers = f.questions.map((q, i) => {
        const v = String(a[i] ?? "").trim()
        check(
          (v || !q.required) && v.length <= 3000 && (!v || !q.options.length || q.options.includes(v)),
          "Check your answers.",
        )
        if (q.key) {
          count++
          if (v === q.key) correct++
        }
        return v
      })
      w.submissions.unshift({
        id: uid,
        user: id,
        form: f.id,
        time: now,
        answers,
        score: count ? Math.round((correct * 100) / count) : null,
        status: "Pending",
      })
      audit("Submitted an application")
      break
    }
    case "review": {
      feature("Applications")
      allow("review")
      const s = w.submissions.find((s) => s.id === p.id)
      check(s && s.user !== id && s.status === "Pending")
      s.status = p.accept ? "Accepted" : "Rejected"
      audit("Reviewed an application")
      break
    }
    default:
      throw new Rule("Unknown operation.")
  }
}
export function visible(w: Workspace, m: Member) {
  const a = access(w, m),
    staff = w.owner === m.id || (w.roles.some((r) => r.rank === m.rank) && !blocked(w, m.id))
  const v = structuredClone(w)
  if (!a.includes("review")) {
    v.forms.forEach((f) => f.questions.forEach((q) => (q.key = "")))
    v.submissions = v.submissions.filter((s) => s.user === m.id)
  }
  if (!a.includes("moderate")) v.cases = v.cases.filter((c) => c.user === m.id)
  if (!enabled(w, "Moderation")) v.cases = []
  if (!enabled(w, "Applications")) {
    v.forms = []
    v.submissions = []
  }
  if (!enabled(w, "Analytics"))
    v.roles.forEach((r) => {
      r.minutes = 0
      r.sessions = 0
    })
  if (!staff) {
    v.members = [m]
    v.events = []
    v.shifts = []
    v.roles = []
    v.log = []
  }
  if (!a.includes("configure")) {
    v.channel = ""
    v.guild = ""
  }
  return v
}
