"use client"
/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { ChevronDown, ChevronRight, Menu } from "lucide-react"
import { site } from "@/config/site"
import { icon } from "@/components/icons"
import { NavAccount } from "@/components/nav-account"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

type NavLink = { title: string; description: string; href: string; icon: string }

/** Small card under its tab. A highlight glides to whichever row you point at. */
function Dropdown({ links }: { links: NavLink[] }) {
  const [hl, setHl] = useState({ x: 0, y: 0, w: 0, h: 0, show: false })
  const wide = links.length > 5
  const point = (e: { currentTarget: HTMLElement }) => {
    const t = e.currentTarget
    setHl({ x: t.offsetLeft, y: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight, show: true })
  }
  return (
    <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
      <div
        onMouseLeave={() => setHl(h => ({ ...h, show: false }))}
        className={cn("relative origin-top rounded-2xl border bg-[#0d0e14] p-1.5 shadow-[0_24px_60px_-16px_#000] animate-in fade-in zoom-in-95 slide-in-from-top-1 duration-200 motion-reduce:animate-none", wide ? "grid w-[34rem] grid-cols-2" : "w-72")}
      >
        <span aria-hidden className="absolute -top-[5px] left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-l border-t bg-[#0d0e14]" />
        <span aria-hidden className="pointer-events-none absolute rounded-xl bg-primary/55 ring-1 ring-brand/20 transition-[left,top,width,height,opacity] duration-200 ease-out"
          style={{ left: hl.x, top: hl.y, width: hl.w, height: hl.h, opacity: hl.show ? 1 : 0 }} />
        {links.map((l, i) => {
          const I = icon(l.icon)
          return (
            <Link key={l.href} href={l.href} onMouseEnter={point} onFocus={point}
              style={{ animationDelay: `${i * 22}ms` }}
              className="relative flex items-center gap-3 rounded-xl p-2.5 outline-none animate-in fade-in slide-in-from-left-1 fill-mode-both duration-300 motion-reduce:animate-none focus-visible:ring-2 focus-visible:ring-ring/50">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border bg-surface text-brand"><I aria-hidden className="size-4" /></span>
              <span className="min-w-0"><span className="block text-sm font-medium">{l.title}</span><span className="block truncate text-xs text-muted-foreground">{l.description}</span></span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function Nav() {
  const { items, signup } = site.nav
  const path = usePathname()
  const [open, setOpen] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const [ind, setInd] = useState<{ x: number; w: number } | null>(null)
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const root = useRef<HTMLElement>(null)

  const tabs = [
    { label: "Home", href: "/" as string | undefined, links: undefined as NavLink[] | undefined },
    ...items.map(n => ({ label: n.label, href: "href" in n ? (n.href as string) : undefined, links: "links" in n ? (n.links as NavLink[]) : undefined })),
  ]
  const isActive = (t: (typeof tabs)[number]) =>
    t.links ? t.links.some(l => path === l.href || path.startsWith(l.href + "/")) : t.href === "/" ? path === "/" : path === t.href

  useEffect(() => { setOpen(null); setInd(null); setSheet(false) }, [path])
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null)
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(null)
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", down)
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); clearTimeout(timer.current) }
  }, [])

  const enter = (label: string, hasMenu: boolean) => {
    clearTimeout(timer.current)
    const el = refs.current[label]
    if (el) setInd({ x: el.offsetLeft, w: el.offsetWidth })
    setOpen(hasMenu ? label : null)
  }
  const leave = () => { timer.current = setTimeout(() => { setOpen(null); setInd(null) }, 140) }
  const base = "relative z-10 flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"

  return (
    <header ref={root} className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <span aria-hidden className="scroll-bar" />
      <div className="mx-auto flex h-[76px] max-w-[74rem] items-center justify-between px-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2.5 text-xl tracking-tight font-semibold">
          <img src={site.logo} alt="" className="size-8 transition-transform duration-300 hover:-rotate-6" />
          <span className="max-[359px]:hidden">{site.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <div className="relative flex items-center gap-1 p-1" onMouseLeave={leave}>
            <span aria-hidden className="absolute inset-y-1 left-0 rounded-lg bg-white/[0.07] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
              style={{ width: ind?.w ?? 0, transform: `translateX(${ind?.x ?? 0}px)`, opacity: ind ? 1 : 0 }} />
            {tabs.map(t => {
              const active = isActive(t)
              const dot = active && <span aria-hidden className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-brand" />
              return (
                <div key={t.label} ref={el => { refs.current[t.label] = el }} className="relative"
                  onMouseEnter={() => enter(t.label, !!t.links)}
                  onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(o => (o === t.label ? null : o)) }}>
                  {t.links ? (<>
                    <button type="button" aria-expanded={open === t.label} aria-haspopup="true" onClick={() => setOpen(o => (o === t.label ? null : t.label))} className={cn(base, (active || open === t.label) && "text-foreground")}>
                      {t.label}<ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-300", open === t.label && "rotate-180")} />{dot}
                    </button>
                    {open === t.label && <Dropdown links={t.links} />}
                  </>) : (
                    <Link href={t.href ?? "/"} className={cn(base, active && "text-foreground")}>{t.label}{dot}</Link>
                  )}
                </div>
              )
            })}
          </div>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <NavAccount signup={signup} />
          <Sheet open={sheet} onOpenChange={setSheet}>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="size-10 lg:hidden" aria-label="Open menu"><Menu /></Button></SheetTrigger>
            <SheetContent>
              <SheetTitle className="mb-6 text-sm font-medium">{site.name}</SheetTitle>
              <nav className="flex flex-col">
                <SheetClose asChild><Link href="/" className="flex min-h-12 items-center border-b text-sm font-medium">Home</Link></SheetClose>
                {items.map(n => "links" in n && n.links ? (
                  <details key={n.label} className="group border-b">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-medium">{n.label}<ChevronRight className="size-4 transition-transform duration-300 group-open:rotate-90" /></summary>
                    <div className="pb-3">{(n.links as NavLink[]).map(l => { const I = icon(l.icon); return (
                      <SheetClose asChild key={l.href}><Link href={l.href} className="flex min-h-11 items-center gap-3 pl-1 text-sm text-muted-foreground"><I aria-hidden className="size-4 text-brand" />{l.title}</Link></SheetClose>) })}</div>
                  </details>
                ) : (
                  <SheetClose asChild key={n.label}><Link href={"href" in n ? n.href : "/"} className="flex min-h-12 items-center border-b text-sm font-medium">{n.label}</Link></SheetClose>
                ))}
              </nav>
              <NavAccount signup={signup} block />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
