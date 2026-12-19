import test from "node:test"
import assert from "node:assert/strict"
import {
  access,
  blocked,
  change,
  enabled,
  fresh,
  rankCheck,
  totals,
  visible,
  weekStart,
} from "../shared/model"
const owner = { id: "1", name: "Owner", rank: 255, role: "Owner" }
const host = { id: "2", name: "Host", rank: 60, role: "Manager" }
const staff = { id: "3", name: "Staff", rank: 20, role: "Team" }
function setup() {
  const w = fresh("100", "Example", "1")
  w.plan = 2
  w.members = [owner, host, staff]
  w.roles = [
    {
      rank: 60,
      name: "Host",
      rights: ["host", "moderate", "rank"],
      minutes: 0,
      sessions: 0,
      discord: "",
    },
    { rank: 20, name: "Team", rights: [], minutes: 60, sessions: 1, discord: "" },
  ]
  return w
}
test("active shift cannot overlap and minutes are clipped to Monday UTC", () => {
  const w = setup(),
    now = Date.parse("2026-12-14T00:30:00Z")
  change(w, staff, { action: "shift", start: true }, now - 3600000)
  assert.throws(() => change(w, staff, { action: "shift", start: true }, now))
  change(w, staff, { action: "shift", start: false }, now)
  assert.equal(totals(w, "3", weekStart(now), now).minutes, 30)
  assert.throws(() => change(w, staff, { action: "shift", start: false }, now))
})
test("only host confirms attendance, once", () => {
  const w = setup(),
    now = Date.now()
  change(w, host, { action: "schedule", title: "Training", time: now }, now)
  const p = { action: "attendance", id: w.events[0].id, attendees: ["3", "3"] }
  assert.throws(() => change(w, owner, p))
  change(w, host, p)
  assert.deepEqual(w.events[0].attendees, ["3"])
  assert.equal(totals(w, "3", 0, now).sessions, 1)
  assert.throws(() => change(w, host, p))
})
test("role removal and hierarchy immediately affect permissions", () => {
  const w = setup()
  rankCheck(w, host, staff, 30)
  for (const t of [host, owner]) assert.throws(() => rankCheck(w, host, t, 20))
  assert.throws(() => rankCheck(w, host, staff, 60))
  assert.throws(() => change(w, host, { action: "role", rank: 20, name: "New" }))
  w.roles = []
  assert.deepEqual(access(w, host), [])
})
test("Shore and Harbor limits and feature flags", () => {
  const w = setup()
  w.plan = 0
  for (const f of ["Applications", "Moderation", "Analytics", "Ranking", "Sync"])
    assert.equal(enabled(w, f), false)
  assert.throws(() => change(w, owner, { action: "case", type: "Strike", user: "3", reason: "Example" }))
  w.plan = 1
  assert.equal(enabled(w, "Sync"), true)
  assert.throws(() => rankCheck(w, owner, staff, 30))
  w.disabled = ["Activity"]
  assert.throws(() => change(w, staff, { action: "shift", start: true }))
})
test("private evidence, automatic suspension, appeal and reversal", () => {
  const w = setup()
  w.limit = 1
  change(w, staff, { action: "shift", start: true })
  change(w, host, { action: "case", user: "3", type: "Strike", reason: "Test", file: "private" })
  assert.ok(blocked(w, "3"))
  assert.ok(w.shifts[0].end)
  assert.equal(visible(w, { ...staff, id: "4" }).cases.length, 0)
  const id = w.cases[0].id
  change(w, staff, { action: "appeal", id, text: "Please review" })
  change(w, owner, { action: "resolve", id, overturn: true })
  assert.ok(!blocked(w, "3"))
})
test("answer keys stay private, scoring, review, and cooldown", () => {
  const w = setup()
  change(w, owner, {
    action: "publish",
    title: "Staff",
    pass: 75,
    cooldown: 24,
    questions: [{ required: true, text: "Choose", options: ["A", "B"], key: "B" }],
  })
  const id = w.forms[0].id
  assert.equal(visible(w, staff).forms[0].questions[0].key, "")
  const p = { action: "apply", id, answers: ["B"] }
  change(w, staff, p)
  assert.equal(w.submissions[0].score, 100)
  assert.equal(visible(w, host).submissions.length, 0)
  change(w, owner, { action: "review", id: w.submissions[0].id, accept: true })
  assert.throws(() => change(w, staff, p))
})
test("unmapped group members can only see their own private data", () => {
  const w = setup()
  change(w, staff, { action: "shift", start: true })
  const v = visible(w, { ...staff, rank: 1 })
  assert.equal(v.members.length, 1)
  assert.equal(v.shifts.length, 0)
  assert.equal(v.log.length, 0)
})
