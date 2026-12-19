import test from "node:test"
import assert from "node:assert/strict"
import { create, run } from "../src/lib/ocean"
import { fresh } from "../shared/model"
test("owner verification, persistent shift, stale edits and transfer protection with stubbed services", async (t) => {
  process.env.SUPABASE_URL = "https://database.invalid"
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only"
  let owner = 1,
    conflict = false
  const w = fresh("11", "Test", "1")
  const row = {
    id: "11",
    state: w,
    version: 0,
    plan: 0,
    disabled: [],
    suspended: false,
  }
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(
        input instanceof Request ? input.url : input.toString(),
      )
      if (url.hostname === "groups.roblox.com") {
        if (url.pathname === "/v1/groups/11")
          return Response.json({ owner: { userId: owner }, name: "Test" })
        if (url.pathname === "/v2/users/1/groups/roles")
          return Response.json({
            data: [
              {
                role: { rank: 255, name: "Owner" },
                group: { id: 11, name: "Test" },
              },
            ],
          })
      }
      if (url.pathname === "/rest/v1/ocevia_groups") {
        if (init?.method === "POST") return new Response(null, { status: 201 })
        if (init?.method === "PATCH") {
          assert.equal(url.searchParams.get("version"), "eq." + row.version)
          if (conflict) return Response.json([])
          Object.assign(row, JSON.parse(String(init.body)))
          return Response.json([{ id: row.id }])
        }
        return Response.json(row)
      }
      throw Error("Unexpected network call")
    },
  )
  await assert.rejects(create("11", "2", "Member"), /owner/)
  await create("11", "1", "Owner")
  await run("11", "1", "Owner", { action: "shift", start: true })
  assert.equal(row.version, 1)
  assert.equal(
    (await run("11", "1", "Owner", { action: "read" })).workspace.shifts.length,
    1,
  )
  conflict = true
  await assert.rejects(
    run("11", "1", "Owner", { action: "shift", start: false }),
    /changed/,
  )
  owner = 2
  await assert.rejects(
    run("11", "1", "Owner", { action: "read" }),
    /Ownership changed/,
  )
})
