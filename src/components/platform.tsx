"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Fields, request } from "./workspaces-app"
import { Input, plans } from "../../shared/model"
type Data = {
  inbox: { actor: string; id: number; body: string; topic: string; email: string }[]
  users: { name: string; id: string; suspended: boolean; discord: string }[]
  groups: {
    name: string
    id: string
    owner: string
    version: number
    suspended: boolean
    plan: number
    expires: string
    disabled: string[]
    updated: string
  }[]
  admins: { id: string }[]
  owner: boolean
  counts: number[]
  health: Record<string, string>
  log: { actor: string; action: string; created: string }[]
}
export function Platform() {
  const [d, set] = useState<Data>(),
    [error, say] = useState(""),
    [q, search] = useState("")
  async function act(p: Input) {
    try {
      set(await request(p, "/api/admin/platform"))
      say("")
      return true
    } catch (e) {
      say((e as Error).message)
      return false
    }
  }
  useEffect(() => {
    void act({ action: "read" })
  }, [])
  function match(x: { name: string; id: string }) {
    return (x.name + x.id).toLowerCase().includes(q.toLowerCase())
  }
  return (
    <div className="desk band stack">
      <small>Ocevia administration</small>
      <div className="row spread">
        <h1>Platform</h1>
        <Link className="button" href="/admin">
          Team & announcements
        </Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {d && (
        <>
          <div className="trio">
            <div className="panel">
              Customers
              <br />
              <strong>{d.counts[0]}</strong>
            </div>
            <div className="panel">
              Workspaces
              <br />
              <strong>{d.counts[1]}</strong>
            </div>
            <div className="panel">
              {Object.entries(d.health).map(([k, v]) => (
                <p key={k}>
                  {k} · {v}
                </p>
              ))}
            </div>
          </div>
          <div className="panel">
            <h2>Workspace activity</h2>
            <p>
              {d.groups.filter((w) => Date.parse(w.updated) > Date.now() - 604800000).length} updated in
              the last 7 days · {d.groups.filter((w) => w.suspended).length} suspended
            </p>
            <div className="row">
              {plans.map((name, i) => (
                <span className="button" key={name}>
                  {name} ·{" "}
                  {
                    d.groups.filter(
                      (w) => (w.expires && Date.parse(w.expires) < Date.now() ? 0 : w.plan) === i,
                    ).length
                  }
                </span>
              ))}
            </div>
          </div>
          <div className="panel">
            <h2>Inbox · {d.inbox.length}</h2>
            {d.inbox.map((t) => (
              <details key={t.id}>
                <summary>
                  {t.topic} · Roblox #{t.actor}
                </summary>
                <p>{t.email}</p>
                <p>{t.body}</p>
                <button onClick={() => act({ action: "resolve", id: String(t.id) })}>Resolve</button>
              </details>
            ))}
          </div>
          <input
            type="search"
            placeholder="Find customer or workspace by name or ID"
            aria-label="Search"
            onChange={(e) => search(e.target.value)}
          />
          <div className="panel">
            <h2>Workspaces</h2>
            {d.groups.filter(match).map((w) => (
              <details key={w.id + "-" + w.version}>
                <summary>
                  {w.name} · {plans[w.plan]} {w.suspended && " • Suspended"}
                </summary>
                <p>
                  Group {w.id} · Owner {w.owner} · Updated {w.updated}
                </p>
                <Fields
                  label="Save changes"
                  submit={(p, f) =>
                    act({
                      action: "workspace",
                      id: w.id,
                      plan: Number(p.plan),
                      version: w.version,
                      expires: p.expires ? new Date(String(p.expires)).toISOString() : null,
                      suspended: !!p.suspended,
                      disabled: f.getAll("disabled"),
                    })
                  }
                >
                  <label>
                    Plan
                    <select name="plan" defaultValue={w.plan}>
                      {plans.map((x, i) => (
                        <option key={x} value={i}>
                          {x}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Access expires at midnight UTC (optional)
                    <input name="expires" type="date" defaultValue={w.expires?.slice(0, 10)} />
                  </label>
                  <label>
                    <input type="checkbox" name="suspended" defaultChecked={w.suspended} />
                    Suspend workspace
                  </label>
                  <p>Disable features</p>
                  <div className="row">
                    {[
                      "Activity",
                      "Sessions",
                      "Moderation",
                      "Applications",
                      "Ranking",
                      "Automation",
                      "Analytics",
                      "Sync",
                    ].map((x) => (
                      <label key={x}>
                        <input
                          name="disabled"
                          type="checkbox"
                          value={x}
                          defaultChecked={w.disabled.includes(x)}
                        />
                        {x}
                      </label>
                    ))}
                  </div>
                </Fields>
              </details>
            ))}
          </div>
          <div className="panel">
            <h2>Customers</h2>
            {d.users.filter(match).map((u) => (
              <div className="row spread line" key={u.id}>
                <span>
                  {u.name} · {u.id} · {u.discord || "Discord unlinked"}
                </span>
                <button onClick={() => act({ action: "customer", id: u.id, suspended: !u.suspended })}>
                  {u.suspended ? "Restore" : "Suspend"}
                </button>
              </div>
            ))}
          </div>
          {d.owner && (
            <div className="panel">
              <h2>Manual platform access</h2>
              {d.admins.map((a) => (
                <div className="row" key={a.id}>
                  {a.id}
                  <button onClick={() => act({ action: "admin", id: a.id, grant: false })}>
                    Revoke
                  </button>
                </div>
              ))}
              <Fields
                label="Grant administrator access"
                submit={(p) => act({ ...p, action: "admin", grant: true })}
              >
                <label>
                  Discord user ID
                  <input name="id" required />
                </label>
              </Fields>
            </div>
          )}
          <div className="panel">
            <h2>Platform audit</h2>
            {d.log.map((l, i) => (
              <div className="line" key={i}>
                {l.action}
                <p>
                  {l.actor} · {l.created}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
