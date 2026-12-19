"use client"
import Link from "next/link"
import { useState } from "react"
import { Search } from "lucide-react"
import type { PageData } from "@/config/site"
import { icon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { CardGrid } from "@/components/cards"
import { cn } from "@/lib/utils"

const input =
  "w-full rounded-lg border bg-background px-3.5 text-base outline-none transition focus:border-brand/60 focus:ring-2 focus:ring-brand/20"

export function SearchGrid({
  cards,
  iconName,
}: {
  cards: Extract<PageData, { kind: "cards" }>["cards"]
  iconName: string
}) {
  const [q, setQ] = useState("")
  const list = cards.filter((c) =>
    [c.title, c.description, c.meta].join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  )
  return (
    <>
      <div className="px-5 py-5 sm:px-10">
        <label className="relative block max-w-sm">
          <Search aria-hidden className="absolute left-3.5 top-3.5 size-4 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search"
            placeholder="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={cn(input, "h-11 pl-10")}
          />
        </label>
      </div>
      <CardGrid cards={list} iconName={iconName} />
      {!list.length && (
        <p className="border-t py-16 text-center text-sm text-muted-foreground">No results.</p>
      )}
    </>
  )
}

export function FormPanel({
  form,
  notice,
  iconName,
}: {
  form: Extract<PageData, { kind: "form" }>
  notice: string
  iconName: string
}) {
  const [sent, setSent] = useState("")
  if (form.eyebrow === "Account")
    return (
      <div className="p-10">
        <Link href="/login">Continue with Roblox to access your account →</Link>
      </div>
    )
  const I = icon(iconName)
  return (
    <>
      <div className="relative hidden place-items-center overflow-hidden border-r border-dashed bg-surface lg:grid">
        <I aria-hidden className="size-24 text-brand/25" strokeWidth={1.1} />
        <svg
          aria-hidden
          viewBox="0 0 600 180"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-44 w-full text-brand"
        >
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              fill="none"
              stroke="currentColor"
              strokeDasharray="5 6"
              strokeOpacity={0.28 - i * 0.07}
              d={`M0 ${65 + i * 42}C100 ${15 + i * 42} 200 ${115 + i * 42} 300 ${65 + i * 42}S500 ${15 + i * 42} 600 ${65 + i * 42}`}
            />
          ))}
        </svg>
      </div>
      <div className="px-5 py-14 sm:px-10 md:py-20">
        <div className="mx-auto max-w-md">
          <p className="mb-4 text-muted-foreground">
            <Link className="text-brand" href="/login">
              Sign in with Roblox
            </Link>{" "}
            before sending.
          </p>
          <form
            className="grid gap-5"
            onSubmit={async (e) => {
              e.preventDefault()
              const el = e.currentTarget
              const f = new FormData(el)
              setSent("Sending…")
              try {
                const r = await fetch("/api/ocean", {
                  method: "POST",
                  body: JSON.stringify({
                    action: "contact",
                    topic: form.submit,
                    email: f.get("email"),
                    body: String(f.get("text")) + " — " + String(f.get("textarea")),
                  }),
                })
                if (r.ok) {
                  el.reset()
                  setSent("Delivered to the Ocevia team.")
                } else setSent((await r.json()).error)
              } catch {
                setSent(notice)
              }
            }}
          >
            {form.fields.map((f) => (
              <label key={f.label} className="grid gap-2 text-sm font-medium">
                {f.label}
                {f.type === "textarea" ? (
                  <textarea name={f.type} required rows={6} className={cn(input, "py-3")} />
                ) : (
                  <input name={f.type} required type={f.type} className={cn(input, "h-11")} />
                )}
              </label>
            ))}
            <Button size="lg" className="mt-2 h-11">
              {form.submit}
            </Button>
            {sent && (
              <p role="status" className="text-center text-sm text-brand">
                {sent}
              </p>
            )}
          </form>
          <div className="mt-4 flex flex-col items-center">
            {form.links?.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex min-h-10 items-center text-sm text-muted-foreground hover:text-brand"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
