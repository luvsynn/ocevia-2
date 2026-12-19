"use client"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useState, FormEvent, ReactNode } from "react"
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Users,
  LayoutDashboard,
  Shield,
  Settings,
  ChartNoAxesColumn,
  Clock3,
  ChevronDown,
  PanelLeft,
  FileText,
  Plug,
  Layers,
  ChevronsUp,
  RefreshCw,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import type { Account } from "@/lib/user-session"
import {
  access,
  blocked,
  change,
  enabled,
  fresh,
  Input,
  plans,
  rankCheck,
  rights,
  target,
  totals,
  weekStart,
  Workspace,
} from "../../shared/model"
import { Graph } from "./ocean-hero"
import { Applications } from "./forms"
import { site, pages } from "@/config/site"
type Group = { id: string; name: string; rank: number; exists: boolean }
const links = {
  Overview: LayoutDashboard,
  Analytics: ChartNoAxesColumn,
  Staff: Users,
  Activity,
  Sessions: CalendarDays,
  Moderation: Shield,
  Applications: FileText,
  Ranking: ChevronsUp,
  Integrations: Plug,
  Subscription: Layers,
  Settings,
}
type Page = keyof typeof links
const time = (t: number) =>
  new Date(t).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
const duration = (n: number) => Math.floor(n / 60) + "h " + (n % 60) + "m"
const day = 86400000
function sample() {
  const now = Date.now(),
    w = fresh("123", "Azure Studios", "1")
  w.plan = 2
  w.members = [
    "River",
    "Nora",
    "Kai",
    "Ari",
    "Sky",
    "Emerson",
    "Luca",
    "Reese",
    "Alex",
    "Jay",
    "Miles",
    "Cameron",
  ].map((name, i) => ({
    id: String(i + 1),
    name,
    rank: i ? (i < 4 ? 80 : 20) : 255,
    role: i ? (i < 4 ? "Supervisor" : "Staff") : "Owner",
  }))
  w.roles = [20, 80].map((rank) => ({
    rank,
    name: rank === 20 ? "Staff" : "Supervisor",
    minutes: 240,
    sessions: 1,
    rights: rank === 80 ? ["host"] : [],
    discord: "",
  }))
  w.shifts = Array.from({ length: 55 }, (_, i) => {
    const start = now - (i % 7) * day - (((i * 19) % 180) + 65) * 60000
    return {
      user: String((i % 11) + 2),
      start,
      end: i === 0 || i === 7 || i === 14 ? 0 : start + (((i * 17) % 60) + 4) * 60000,
    }
  })
  w.events = ["Staff training", "Community meetup", "Orientation"].map((title, i) => ({
    id: String(i),
    title,
    host: "1",
    time: now + (i * 4 - 1) * 3600000,
    attendees: [],
    closed: false,
  }))
  w.log = [
    { time: now - 120000, user: "2", text: "Started a shift" },
    { time: now - 420000, user: "1", text: "Scheduled Staff training" },
    { time: now - 820000, user: "5", text: "Ended a shift" },
  ]
  w.forms = [
    {
      title: "Join the training team",
      questions: [
        {
          text: "Why would you like to host?",
          section: "Experience",
          required: true,
          options: [],
          key: "",
        },
      ],
      open: true,
      pass: 0,
      cooldown: 24,
      id: "a",
    },
  ]
  w.submissions = [
    {
      user: "4",
      form: "a",
      id: "s",
      time: now,
      score: null,
      status: "Pending",
      answers: ["I enjoy helping new recruits practice."],
    },
  ]
  return w
}
export async function request(p: Input | FormData, path = "/api/ocean") {
  const r = await fetch(path, {
    method: "POST",
    body: p instanceof FormData ? p : JSON.stringify(p),
  })
  const result = await r.json()
  if (!r.ok) throw Error(result.error || "Request failed.")
  return result
}
export function Fields({
  submit,
  children,
  label,
}: {
  submit: (p: Input, f: FormData) => Promise<boolean>
  children: ReactNode
  label: string
}) {
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget,
      f = new FormData(form)
    if (await submit(Object.fromEntries(f), f)) form.reset()
  }
  return (
    <form className="stack" onSubmit={send}>
      {children}
      <button className="go">{label}</button>
    </form>
  )
}
export function WorkspacesApp({
  account,
  discordStatus,
}: {
  account?: Account
  discordStatus?: string
}) {
  const demo = !account
  const [groups, list] = useState<Group[]>([]),
    [w, set] = useState<Workspace>(),
    [page, go] = useState<Page>("Overview"),
    [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [rail, collapse] = useState(false),
    [mobile, open] = useState(false),
    [now, tick] = useState(0),
    [search, filter] = useState(""),
    [client, app] = useState(""),
    [token, key] = useState(""),
    [profile, select] = useState(""),
    [linked, link] = useState("")
  const id = String(account?.roblox.id || 1)
  useEffect(() => {
    tick(Date.now())
    const timer = setInterval(() => tick(Date.now()), 30000)
    if (!account) set(sample())
    else {
      wait(true)
      request({ action: "list" })
        .then((r) => {
          list(r.groups)
          app(r.client)
          link(r.discord)
          if (discordStatus) say("Discord • " + discordStatus)
        })
        .catch((e) => say(e.message))
        .finally(() => wait(false))
    }
    return () => clearInterval(timer)
  }, [account, discordStatus])
  function navigate(p: Page) {
    go(p)
    open(false)
    say("")
    key("")
    select("")
    window.scrollTo(0, 0)
  }
  async function act(p: Input, file?: File) {
    if (busy) return false
    wait(true)
    say("")
    try {
      if (demo && w) {
        const next = structuredClone(w),
          m = target(next, id)
        if (file?.size || ["refresh", "key", "connect", "download"].includes(String(p.action)))
          throw Error("Connect a real workspace to use external services.")
        if (p.action === "rank") {
          const t = target(next, p.user)
          rankCheck(next, m, t, Number(p.rank))
          t.rank = Number(p.rank)
          t.role = "Rank " + t.rank
          next.log.unshift({
            time: Date.now(),
            user: id,
            text: "Changed " + t.name + " to " + t.rank,
          })
        } else change(next, m, p)
        set(next)
        say("Updated demo. Reload to reset.")
      } else {
        if (file?.size) {
          const f = new FormData()
          f.set("group", w!.id)
          f.set("file", file)
          p.file = (await request(f)).path
        }
        let r = await request({ group: w?.id, ...p })
        if (r.url) {
          location.assign(r.url)
          return true
        }
        while (r.cursor) {
          set(r.workspace)
          r = await request({ group: w?.id, ...p, cursor: r.cursor })
        }
        set(r.workspace)
        if (r.token) key(r.token)
        if (!w) {
          navigate("Overview")
          list(groups.map((g) => (g.id === r.workspace.id ? { ...g, exists: true } : g)))
        }
        say(r.warning || (p.action === "read" ? "" : "Saved."))
      }
      tick(Date.now())
      return true
    } catch (e) {
      say((e as Error).message)
      return false
    } finally {
      wait(false)
    }
  }
  const notice = (
    <div role="status" className={busy || msg ? "notice" : "hidden"}>
      {busy ? "Connecting…" : msg}
      {!busy && (
        <button aria-label="Dismiss" onClick={() => say("")}>
          <X size={14} />
        </button>
      )}
    </div>
  )
  const logout = (
    <button
      onClick={async () => {
        if (!demo) await fetch("/api/auth/signout", { method: "POST" })
        location.assign("/")
      }}
    >
      <LogOut size={16} />
      {demo ? "Exit demo" : "Sign out"}
    </button>
  )
  if (!w)
    return (
      <div className="desk band">
        <div className="row spread">
          <Link prefetch={false} href="/" className="row">
            <Image src={site.logo} alt="" width={38} height={38} className="rounded-full" />
            Ocevia
          </Link>
          {logout}
        </div>
        <div className="mt-20">
          <small>Roblox groups</small>
          <h1>Choose a workspace</h1>
          {notice}
          {account && (
            <div className="stack">
              {groups.map((g) => (
                <div className="panel row spread" key={g.id}>
                  <h2>{g.name}</h2>
                  <button
                    className="go"
                    disabled={busy}
                    onClick={() => act({ action: g.exists ? "read" : "create", group: g.id })}
                  >
                    {g.exists ? "Open workspace" : "Connect group"}
                    <ArrowRight size={16} />
                  </button>
                </div>
              ))}
              {!groups.length && !busy && (
                <p>No workspaces found. Only group owners can connect a new group.</p>
              )}
              <div className="row">
                <Link prefetch={false} className="button" href={"/api/auth/discord/link"}>
                  {linked ? "Relink Discord" : "Link Discord"}
                </Link>
                {linked && (
                  <button
                    onClick={async () => {
                      if (
                        (
                          await fetch("/api/auth/discord/unlink", {
                            method: "POST",
                          })
                        ).ok
                      )
                        location.reload()
                    }}
                  >
                    Unlink
                  </button>
                )}
                <Link prefetch={false} className="button" href="/demo">
                  Explore demo
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  const me = target(w, id),
    can = access(w, me),
    owner = w.owner === id,
    staff = owner || (w.roles.some((r) => r.rank === me.rank) && !blocked(w, id))
  const name = (uid: string) => w.members.find((x) => x.id === uid)?.name || uid
  const active = w.shifts.filter((s) => !s.end),
    on = active.some((s) => s.user === id)
  const rows = w.members
    .filter((m) => m.id === w.owner || w.roles.some((r) => r.rank === m.rank))
    .map((m) => {
      const stats = totals(w, m.id, weekStart(now), now),
        role = w.roles.find((r) => r.rank === m.rank)
      return {
        ...m,
        ...stats,
        goal:
          role && (role.minutes || role.sessions)
            ? stats.minutes >= role.minutes && stats.sessions >= role.sessions
              ? "Met"
              : "In progress"
            : "—",
      }
    })
    .sort((a, b) => b.minutes - a.minutes)
  const met = rows.filter((r) => r.goal === "Met").length,
    assigned = rows.filter((r) => r.goal !== "—").length
  const days = Array.from({ length: 7 }, (_, i) => Math.floor(now / day) * day - (6 - i) * day)
  const shift = (
    <button className="go" onClick={() => act({ action: "shift", start: !on })}>
      <Clock3 size={17} />
      {on ? "Clock out" : "Clock in"}
    </button>
  )
  const picker = (
    <label>
      Staff member
      <select name="user" required defaultValue="">
        <option value="" disabled>
          Select staff
        </option>
        {rows
          .filter((x) => x.rank < me.rank)
          .map((x) => (
            <option value={x.id} key={x.id}>
              {x.name} · {x.role}
            </option>
          ))}
      </select>
    </label>
  )
  const eventList = (
    <div className="panel">
      <h2>Sessions</h2>
      {!w.events.length && <p>No sessions scheduled.</p>}
      {w.events
        .slice()
        .sort((a, b) => a.time - b.time)
        .map((e) => (
          <details key={e.id}>
            <summary>
              {e.title} · {e.closed ? "Closed" : time(e.time)}
            </summary>
            <p>
              Host • {name(e.host)} · ID {e.id}
            </p>
            {e.closed ? (
              <p>Attended • {e.attendees.map(name).join(", ") || "Nobody"}</p>
            ) : (
              e.host === id &&
              now >= e.time && (
                <Fields
                  label="Confirm attendance"
                  submit={(_, f) =>
                    act({
                      action: "attendance",
                      id: e.id,
                      attendees: f.getAll("attendee"),
                    })
                  }
                >
                  {rows
                    .filter((m) => m.id !== id)
                    .map((m) => (
                      <label key={m.id}>
                        <input type="checkbox" name="attendee" value={m.id} />
                        {m.name}
                      </label>
                    ))}
                </Fields>
              )
            )}
          </details>
        ))}
    </div>
  )
  const chart = (
    <div className="panel">
      <h2>Shift hours</h2>
      <p>Last seven days · UTC</p>
      <Graph
        values={days.map(
          (d) =>
            Math.round(
              w.members.reduce((n, m) => n + totals(w, m.id, d, Math.min(now, d + day)).minutes, 0) / 6,
            ) / 10,
        )}
      />
      <div className="row spread">
        {days.map((d) => (
          <p key={d}>
            {new Date(d).toLocaleDateString("en", {
              weekday: "short",
              timeZone: "UTC",
            })}
          </p>
        ))}
      </div>
    </div>
  )
  const history = (
    <div className="panel">
      <h2>Recent activity</h2>
      {!w.log.length && <p>Workspace created. Map ranks in Settings to bring your team in.</p>}
      {w.log.slice(0, 25).map((l, i) => (
        <div className="line" key={i}>
          <b>{name(l.user)}</b> {l.text}
          <p>{time(l.time)}</p>
        </div>
      ))}
    </div>
  )
  const directory = (
    <div className="panel">
      <div className="row spread">
        <h2>{page === "Staff" ? "Staff directory" : "Weekly leaderboard"}</h2>
        {can.includes("configure") && (
          <button onClick={() => act({ action: "refresh" })}>
            <RefreshCw size={15} />
            Sync staff
          </button>
        )}
      </div>
      <input
        aria-label="Search staff"
        placeholder="Search staff or rank"
        value={search}
        onChange={(e) => filter(e.target.value)}
      />
      {rows
        .filter((m) => (m.name + " " + m.role).toLowerCase().includes(search.toLowerCase()))
        .map((m) => (
          <details key={m.id} open={profile === m.id || undefined}>
            <summary onClick={() => select("")}>
              <span
                className="initial"
                style={
                  m.avatar
                    ? {
                        backgroundImage: "url(" + m.avatar + ")",
                        backgroundSize: "cover",
                      }
                    : {}
                }
              >
                {!m.avatar && m.name[0]}
              </span>{" "}
              {m.name} · {m.role} {active.some((s) => s.user === m.id) && " • On shift"}
              <span className="float-right">{duration(m.minutes)}</span>
            </summary>
            <p>
              Roblox ID {m.id} · Rank {m.rank} · {m.sessions} sessions{" "}
              {enabled(w, "Analytics") && " · Quota " + m.goal}
            </p>
            {w.cases
              .filter((c) => c.user === m.id)
              .map((c) => (
                <p key={c.id}>
                  {c.type} · {c.resolution || "Recorded"} · {time(c.time)}
                </p>
              ))}
          </details>
        ))}
    </div>
  )
  const available = Object.keys(links).filter(
    (p) => staff || ["Applications", "Moderation", "Subscription"].includes(p),
  ) as Page[]
  const tab = available.includes(page) ? page : available[0]
  return (
    <div className={"desk shell " + (rail ? "rail " : "") + (mobile ? "mobile" : "")}>
      <aside>
        <div className="row spread">
          <Link prefetch={false} href="/" className="row word">
            <Image src={site.logo} alt="" width={38} height={38} className="rounded-full" />
            <span>Ocevia</span>
          </Link>
          <button className="mobileOnly" onClick={() => open(false)} aria-label="Close">
            <X />
          </button>
        </div>
        <button
          className="switch"
          title="Switch workspace"
          onClick={() => {
            key("")
            say("")
            if (demo) location.assign("/")
            else set(undefined)
          }}
        >
          <span className="initial">{w.name[0]}</span>
          <span>{w.name}</span>
          <ChevronDown size={14} />
        </button>
        <nav>
          {available.map((p) => {
            const I = links[p]
            return (
              <div key={p}>
                {["Overview", "Staff", "Integrations"].includes(p) && (
                  <small>
                    {p === "Staff" ? "Management" : p === "Integrations" ? "Workspace" : "Explore"}
                  </small>
                )}
                <button
                  title={p}
                  aria-current={p === tab ? "page" : undefined}
                  onClick={() => navigate(p)}
                >
                  <I size={18} />
                  <span>{p}</span>
                </button>
              </div>
            )
          })}
        </nav>
        <div className="mt-auto">
          <details>
            <summary>{me.name}</summary>
            {logout}
          </details>
        </div>
      </aside>
      <div className="body">
        <div className="top row spread">
          <div className="row">
            <button className="desktopOnly" aria-label="Toggle sidebar" onClick={() => collapse(!rail)}>
              <PanelLeft size={18} />
            </button>
            <button className="mobileOnly" aria-label="Menu" onClick={() => open(true)}>
              <Menu size={18} />
            </button>
            {tab}
          </div>
          <div className="row">
            {demo ? (
              <Link prefetch={false} href="/signup" className="demoTag">
                Demo · Sign up
              </Link>
            ) : (
              <button aria-label="Refresh workspace" onClick={() => act({ action: "read" })}>
                <RefreshCw size={16} />
              </button>
            )}
            <span className="initial">{me.name[0]}</span>
          </div>
        </div>
        <section className="content">
          {notice}
          <div className="row spread mb-6">
            <div>
              <small>
                {w.name} / {plans[w.plan]}
              </small>
              <h1>{tab === "Overview" ? "Welcome, " + me.name : tab}</h1>
            </div>
            {staff && ["Overview", "Activity"].includes(tab) && shift}
          </div>
          <fieldset disabled={busy} className="stack" key={tab}>
            {!enabled(w, tab) ? (
              <div className="panel">
                <h2>
                  {w.disabled.includes(tab)
                    ? "Temporarily unavailable"
                    : "Included with " + (tab === "Ranking" ? "Open Sea" : "Harbor")}
                </h2>
                <button onClick={() => navigate("Subscription")}>View plans</button>
              </div>
            ) : (
              <>
                {tab === "Overview" && (
                  <>
                    <div className="trio summary-stats">
                      {[
                        ["Staff", rows.length],
                        ["On shift", active.length],
                        enabled(w, "Analytics")
                          ? ["Quota met", assigned ? Math.round((met * 100) / assigned) + "%" : "—"]
                          : ["Open sessions", w.events.filter((e) => !e.closed).length],
                      ].map(([k, n], i) => (
                        <div className="panel" key={k}>
                          <p>{k}</p>
                          <strong>{n}</strong>
                          <button
                            onClick={() =>
                              navigate(
                                (
                                  [
                                    "Staff",
                                    "Activity",
                                    enabled(w, "Analytics") ? "Analytics" : "Sessions",
                                  ] as Page[]
                                )[i],
                              )
                            }
                            aria-label={"View " + k}
                          >
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="pair">
                      {chart}
                      {eventList}
                    </div>
                    {can.includes("review") && w.submissions.some((s) => s.status === "Pending") && (
                      <button onClick={() => navigate("Applications")}>
                        Applications awaiting review →
                      </button>
                    )}
                    <details className="activity-fold">
                      <summary>Recent activity</summary>
                      {history}
                    </details>
                  </>
                )}
                {tab === "Analytics" && (
                  <>
                    {chart}
                    <div className="trio">
                      {[
                        ["Staff meeting quota", met + " / " + assigned],
                        ["No shift this week", rows.filter((r) => !r.minutes).length],
                        [
                          "Confirmed sessions",
                          w.events.filter((e) => e.closed && e.time >= weekStart(now)).length,
                        ],
                      ].map(([k, v]) => (
                        <div key={k} className="panel">
                          <p>{k}</p>
                          <strong>{v}</strong>
                        </div>
                      ))}
                    </div>
                    {directory}
                  </>
                )}
                {tab === "Staff" && directory}
                {tab === "Activity" && (
                  <>
                    {directory}
                    <div className="panel">
                      <h2>Shift history</h2>
                      {!w.shifts.length && <p>No shifts yet.</p>}
                      {w.shifts.map((s, i) => (
                        <div key={i} className="line">
                          {name(s.user)} · {time(s.start)} → {s.end ? time(s.end) : "Active"}
                          <p>{duration(Math.floor(((s.end || now) - s.start) / 60000))}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {tab === "Sessions" && (
                  <>
                    {can.includes("host") && (
                      <div className="panel">
                        <h2>Schedule a session</h2>
                        <Fields
                          label="Schedule"
                          submit={(p) =>
                            act({
                              ...p,
                              action: "schedule",
                              time: Date.parse(String(p.time)),
                            })
                          }
                        >
                          <label>
                            Session title
                            <input name="title" required />
                          </label>
                          <label>
                            Starts in your local time
                            <input name="time" type="datetime-local" required />
                          </label>
                        </Fields>
                      </div>
                    )}
                    {eventList}
                  </>
                )}
                {tab === "Applications" && (
                  <Applications w={w} act={act} review={can.includes("review")} id={id} />
                )}
                {tab === "Moderation" && (
                  <>
                    {can.includes("moderate") && (
                      <div className="panel">
                        <h2>Record an infraction</h2>
                        <p>
                          Suspension and termination block workspace access. Use Ranking separately for
                          Roblox rank changes.
                        </p>
                        <Fields
                          label="Record case"
                          submit={(p, f) => act({ ...p, action: "case" }, f.get("evidence") as File)}
                        >
                          {picker}
                          <label>
                            Action
                            <select name="type">
                              {["Warning", "Strike", "Suspension", "Demotion", "Termination"].map(
                                (t) => (
                                  <option key={t}>{t}</option>
                                ),
                              )}
                            </select>
                          </label>
                          <label>
                            Reason
                            <textarea name="reason" required />
                          </label>
                          <label>
                            Evidence · PNG, JPEG or WebP
                            <input
                              name="evidence"
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                            />
                          </label>
                        </Fields>
                      </div>
                    )}
                    {owner && enabled(w, "Automation") && (
                      <div className="panel">
                        <Fields label="Save policy" submit={(p) => act({ ...p, action: "policy" })}>
                          <label>
                            Automatically suspend after this many strikes (0 disables)
                            <input name="limit" type="number" min="0" defaultValue={w.limit} />
                          </label>
                        </Fields>
                      </div>
                    )}
                    <div className="panel">
                      <h2>Case history</h2>
                      {!w.cases.length && <p>No cases.</p>}
                      {w.cases.map((c) => (
                        <details key={c.id}>
                          <summary>
                            {c.type} · {name(c.user)} ·{" "}
                            {c.resolution || (c.appeal ? "Appealed" : "Recorded")}
                          </summary>
                          <p>
                            {time(c.time)} · {name(c.by)}
                          </p>
                          {c.reason}
                          {c.file && (
                            <button onClick={() => act({ action: "download", id: c.id })}>
                              Download evidence
                            </button>
                          )}
                          <p>{c.appeal}</p>
                          {!c.resolution &&
                            (id === c.user
                              ? !c.appeal && (
                                  <Fields
                                    label="Appeal"
                                    submit={(p) => act({ ...p, action: "appeal", id: c.id })}
                                  >
                                    <textarea name="text" aria-label="Appeal" required />
                                  </Fields>
                                )
                              : can.includes("moderate") && (
                                  <div className="row">
                                    {[true, false].map((x) => (
                                      <button
                                        key={String(x)}
                                        onClick={() =>
                                          act({
                                            action: "resolve",
                                            id: c.id,
                                            overturn: x,
                                          })
                                        }
                                      >
                                        {x ? "Overturn" : "Uphold"}
                                      </button>
                                    ))}
                                  </div>
                                ))}
                        </details>
                      ))}
                    </div>
                  </>
                )}
                {tab === "Ranking" && (
                  <>
                    {can.includes("rank") ? (
                      <div className="panel">
                        <h2>Change Roblox rank</h2>
                        <Fields
                          label="Update rank"
                          submit={(p) =>
                            confirm("Apply this rank change?")
                              ? act({ ...p, action: "rank" })
                              : Promise.resolve(false)
                          }
                        >
                          {picker}
                          <label>
                            Target rank number
                            <input name="rank" type="number" min="1" max={me.rank - 1} required />
                          </label>
                        </Fields>
                      </div>
                    ) : (
                      <p>Ranking permission required.</p>
                    )}
                    {history}
                  </>
                )}
                {tab === "Settings" &&
                  (owner ? (
                    <div className="panel">
                      <h2>Rank mappings</h2>
                      <p>Map a Roblox rank number, then sync the directory in Staff.</p>
                      {[...w.roles, null].map((r) => (
                        <details key={r?.rank || 0}>
                          <summary>{r ? r.rank + " · " + r.name : "＋ Map a rank"}</summary>
                          <Fields
                            label="Save role"
                            submit={(p, f) =>
                              act({
                                ...p,
                                action: "role",
                                rights: f.getAll("rights"),
                              })
                            }
                          >
                            <label>
                              Role name
                              <input required name="name" defaultValue={r?.name} />
                            </label>
                            <label>
                              Rank
                              <input
                                name="rank"
                                type="number"
                                required
                                min="1"
                                max="254"
                                readOnly={!!r}
                                defaultValue={r?.rank}
                              />
                            </label>
                            <div className="row">
                              {rights.map((x) => (
                                <label key={x}>
                                  <input
                                    type="checkbox"
                                    value={x}
                                    name="rights"
                                    defaultChecked={r?.rights.includes(x)}
                                  />
                                  {x}
                                </label>
                              ))}
                            </div>
                            {enabled(w, "Analytics") && (
                              <>
                                <label>
                                  Minutes per week
                                  <input name="minutes" type="number" defaultValue={r?.minutes || 0} />
                                </label>
                                <label>
                                  Sessions per week
                                  <input name="sessions" type="number" defaultValue={r?.sessions || 0} />
                                </label>
                                <label>
                                  Discord role ID
                                  <input name="discord" defaultValue={r?.discord} />
                                </label>
                              </>
                            )}
                          </Fields>
                          {r && (
                            <button onClick={() => act({ ...r, action: "role", remove: true })}>
                              Remove mapping
                            </button>
                          )}
                        </details>
                      ))}
                    </div>
                  ) : (
                    <p>Only the group owner can edit role mappings.</p>
                  ))}
                {tab === "Integrations" && (
                  <>
                    <div className="panel">
                      <h2>Discord</h2>
                      {!demo && (
                        <div className="row">
                          <Link prefetch={false} className="button" href={"/api/auth/discord/link"}>
                            {linked ? "Relink account" : "Link Discord"}
                          </Link>
                          {owner && client && (
                            <Link
                              prefetch={false}
                              className="button"
                              href={
                                "https://discord.com/oauth2/authorize?client_id=" +
                                client +
                                "&scope=bot%20applications.commands&permissions=268438528"
                              }
                            >
                              Invite bot
                            </Link>
                          )}
                        </div>
                      )}
                      {owner && (
                        <Fields label="Save connection" submit={(p) => act({ ...p, action: "connect" })}>
                          <label>
                            Server ID · clear to disconnect
                            <input name="guild" defaultValue={w.guild} />
                          </label>
                          <label>
                            Session announcement channel ID
                            <input name="channel" defaultValue={w.channel} />
                          </label>
                        </Fields>
                      )}
                    </div>
                    <div className="panel">
                      <h2>Roblox group #{w.id}</h2>
                      <p>Only in-game ranking needs a server script.</p>
                      {owner && enabled(w, "Ranking") && (
                        <button
                          onClick={() => {
                            if (
                              !w.keySet ||
                              confirm("Revoke the current game key and generate a new one?")
                            )
                              void act({ action: "key" })
                          }}
                        >
                          {w.keySet ? "Rotate" : "Generate"} game key
                        </button>
                      )}
                      {token && (
                        <p>
                          Save in Roblox Secrets now. Shown once. <code>{token}</code>
                        </p>
                      )}
                    </div>
                  </>
                )}
                {tab === "Subscription" && (
                  <>
                    <p>Planned monthly Robux pricing. Ocevia staff activate upgrades manually.</p>
                    <div className="trio">
                      {pages.pricing.kind === "pricing" &&
                        pages.pricing.plans.map((p, i) => (
                          <div key={p.name} className="panel">
                            <small>
                              {p.name} {i === w.plan ? "· Current" : ""}
                            </small>
                            <strong>{p.price}</strong>
                            {p.features.map((f) => (
                              <p key={f}>{f}</p>
                            ))}
                          </div>
                        ))}
                    </div>
                    <Link prefetch={false} href="/contact" className="button">
                      Contact Ocevia
                    </Link>
                  </>
                )}
              </>
            )}
          </fieldset>
        </section>
      </div>
    </div>
  )
}
