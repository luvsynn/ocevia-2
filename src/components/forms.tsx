"use client"
import { useState } from "react"
import { Input, Question, Workspace } from "../../shared/model"
import { Fields } from "./workspaces-app"
const blank = (): Question => ({ section: "", required: true, text: "", options: [], key: "" })
export function Applications({
  w,
  act,
  review,
  id,
}: {
  w: Workspace
  act: (p: Input) => Promise<boolean>
  review: boolean
  id: string
}) {
  const [qs, set] = useState([blank()])
  function move(i: number, j: number) {
    if (!Number.isInteger(i) || i < 0 || i >= qs.length || j < 0 || j >= qs.length) return
    const q = qs.slice()
    q.splice(j, 0, ...q.splice(i, 1))
    set(q)
  }
  return (
    <>
      {review && (
        <details className="panel">
          <summary>＋ Build an application</summary>
          <Fields
            label="Publish"
            submit={async (p) => {
              const ok = await act({
                ...p,
                action: "publish",
                questions: qs.map((q) => ({
                  ...q,
                  options: q.options.map((x) => x.trim()).filter(Boolean),
                })),
              })
              if (ok) set([blank()])
              return ok
            }}
          >
            <label>
              Title
              <input name="title" required />
            </label>
            <div className="row">
              <label>
                Passing score (%)
                <input name="pass" type="number" defaultValue="75" min="0" max="100" />
              </label>
              <label>
                Cooldown (hours)
                <input name="cooldown" type="number" defaultValue="24" min="0" />
              </label>
            </div>
            {qs.map((q, i) => {
              function patch(v: Partial<Question>) {
                set(qs.map((x, j) => (i === j ? { ...q, ...v } : x)))
              }
              return (
                <div
                  key={i}
                  className="panel stack"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    move(Number(e.dataTransfer.getData("text/plain")), i)
                  }}
                >
                  <div className="row">
                    Question {i + 1}
                    <button type="button" onClick={() => move(i, i - 1)}>
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, i + 1)}>
                      ↓
                    </button>
                    <button type="button" onClick={() => set(qs.filter((_, j) => i !== j))}>
                      Remove
                    </button>
                  </div>
                  <label>
                    Section
                    <input value={q.section} onChange={(e) => patch({ section: e.target.value })} />
                  </label>
                  <label>
                    Question
                    <input required value={q.text} onChange={(e) => patch({ text: e.target.value })} />
                  </label>
                  <label>
                    Choices, one per line. Leave blank for a written response.
                    <textarea
                      value={q.options.join("\n")}
                      onChange={(e) => patch({ options: e.target.value.split("\n"), key: "" })}
                    />
                  </label>
                  {q.options.some(Boolean) && (
                    <label>
                      Correct answer
                      <select value={q.key} onChange={(e) => patch({ key: e.target.value })}>
                        <option value="">Ungraded</option>
                        {q.options.filter(Boolean).map((v, j) => (
                          <option key={j}>{v.trim()}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) => patch({ required: e.target.checked })}
                    />
                    Required
                  </label>
                </div>
              )
            })}
            <button type="button" onClick={() => set([...qs, blank()])}>
              Add question
            </button>
          </Fields>
        </details>
      )}
      <div className="panel">
        <h2>Forms</h2>
        {!w.forms.length && <p>No forms yet.</p>}
        {w.forms.map((f) => (
          <details key={f.id}>
            <summary>
              {f.title} · {f.open ? "Open" : "Closed"}
            </summary>
            {review && (
              <button onClick={() => act({ action: "toggle", id: f.id })}>
                {f.open ? "Close" : "Reopen"} form
              </button>
            )}
            {f.open && (
              <Fields
                label="Submit application"
                submit={(_, data) => act({ action: "apply", id: f.id, answers: data.getAll("answer") })}
              >
                {f.questions.map((q, i) => (
                  <label key={i}>
                    <small>{q.section}</small>
                    {q.text} {q.required ? "*" : ""}
                    {q.options.length ? (
                      <select name="answer" required={q.required}>
                        <option value="">Choose…</option>
                        {q.options.map((x, j) => (
                          <option key={j}>{x}</option>
                        ))}
                      </select>
                    ) : (
                      <textarea name="answer" required={q.required} />
                    )}
                  </label>
                ))}
              </Fields>
            )}
          </details>
        ))}
      </div>
      <div className="panel">
        <h2>Submissions</h2>
        {!w.submissions.length && <p>No submissions yet.</p>}
        {w.submissions.map((s) => {
          const f = w.forms.find((x) => x.id === s.form)!
          return (
            <details key={s.id}>
              <summary>
                {f.title} · {w.members.find((m) => m.id === s.user)?.name} · {s.status}
              </summary>
              {s.score !== null && (
                <p>
                  {s.score}% · {s.score >= f.pass ? "Passed" : "Below target"}
                </p>
              )}
              {s.answers.map((a, i) => (
                <div key={i}>
                  <p>{f.questions[i].text}</p>
                  {a}
                </div>
              ))}
              {review && id !== s.user && s.status === "Pending" && (
                <div className="row">
                  {[true, false].map((b) => (
                    <button
                      key={String(b)}
                      onClick={() => act({ action: "review", id: s.id, accept: b })}
                    >
                      {b ? "Accept" : "Reject"}
                    </button>
                  ))}
                </div>
              )}
            </details>
          )
        })}
      </div>
    </>
  )
}
