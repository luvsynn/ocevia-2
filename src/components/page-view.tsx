import {Current} from "./ocean-hero"
import Link from "next/link"
import { Check, ChevronRight } from "lucide-react"
import { site, type PageData } from "@/config/site"
import { productDetails } from "@/config/details"
import { Button } from "@/components/ui/button"
import { Frame, Badge, SectionHeading, CellGrid, cell } from "@/components/frame"
import { Reveal } from "@/components/reveal"
import { CardGrid } from "@/components/cards"
import { SearchGrid, FormPanel } from "@/components/page-client"
import { Faq } from "@/components/sections/faq"
import { ClosingCta } from "@/components/sections/closing-cta"
import { cn } from "@/lib/utils"

const rise = "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 motion-reduce:animate-none"
function Body({ text }: { text: string }) {
  return (
    <div className="mt-3 max-w-2xl space-y-4 leading-relaxed text-muted-foreground">
      {text.split("\n\n").map((b, i) => b.startsWith("- ")
        ? <ul key={i} className="list-disc space-y-2 pl-5 marker:text-brand/60">{b.split("\n").map(li => <li key={li}>{li.replace(/^- /, "")}</li>)}</ul>
        : <p key={i}>{b}</p>)}
    </div>
  )
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")

function iconName(page: PageData, path: string) {
  for (const n of site.nav.items) if ("links" in n && n.links) { const l = n.links.find(l => l.href === path); if (l) return l.icon }
  return ({ Product: "grid", Explore: "globe", Company: "users", Docs: "book", Legal: "shield", Pricing: "tag", Resources: "message", Account: "users" } as Record<string, string>)[page.eyebrow] ?? "star"
}

function Header({ page }: { page: PageData }) {
  const note = "note" in page ? page.note : undefined
  return (
    <Frame innerClassName="relative isolate overflow-hidden px-5 pb-14 pt-10 sm:px-10 md:pb-20 md:pt-14">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(55%_110%_at_100%_0%,var(--primary)_0%,transparent_70%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-25 isolate"><Current/></div><nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <Link href="/" className="flex min-h-9 items-center hover:text-foreground">Home</Link><ChevronRight aria-hidden className="size-3.5" /><span>{page.eyebrow}</span>
      </nav>
      <div className={cn(rise, "mt-10 md:mt-14")}><Badge>{page.eyebrow}</Badge></div>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
        <h1 className={cn(rise, "delay-100 text-balance text-4xl font-medium leading-[1.07] tracking-[-0.045em] md:text-[3.5rem]")}>{page.title}<span className="text-brand">{/[.?!]$/.test(page.title) ? "" : "."}</span></h1>
        <p className={cn(rise, "delay-200 max-w-md text-pretty text-[17px] leading-relaxed text-muted-foreground")}>{page.description}</p>
      </div>
      {note && <p className="mt-9 w-fit max-w-xl rounded-lg border border-brand/20 bg-primary/30 px-3.5 py-2 text-xs leading-relaxed text-brand">{note}</p>}
    </Frame>
  )
}

export function PageView({ page, path }: { page: PageData; path: string }) {
  const d = productDetails[path.slice(1)]
  const icn = iconName(page, path)
  return (
    <>
      <Header page={page} />
      {page.kind === "cards" && <Frame>{page.search ? <SearchGrid key={path} cards={page.cards} iconName={icn} /> : <CardGrid cards={page.cards} iconName={icn} />}</Frame>}
      {page.kind === "form" && <Frame innerClassName="grid lg:grid-cols-2"><FormPanel form={page} notice={site.formNotice} iconName={icn} /></Frame>}
      {page.kind === "prose" && (
        <Frame innerClassName="grid lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="hidden border-r border-dashed px-8 py-14 lg:block">
            <nav aria-label="On this page" data-lenis-prevent className="sticky top-24 max-h-[calc(100svh-8rem)] overflow-y-auto">
              <p className="text-xs font-medium">On this page</p>
              <ul className="mt-3">{page.sections.map(s => <li key={s.heading}><a href={`#${slug(s.heading)}`} className="flex min-h-9 items-center text-[13px] text-muted-foreground transition-colors hover:text-brand">{s.heading}</a></li>)}</ul>
            </nav>
          </aside>
          <article className="divide-y divide-dashed bg-surface">
            {page.sections.map(s => <div key={s.heading} id={slug(s.heading)} className="scroll-mt-20 px-5 py-10 sm:px-10 md:py-12"><Reveal><h2 className="text-xl font-medium tracking-tight">{s.heading}</h2><Body text={s.body} /></Reveal></div>)}
          </article>
        </Frame>
      )}
      {page.kind === "pricing" && (
        <Frame innerClassName="grid gap-5 lg:grid-cols-3">
          {page.plans.map((p, i) => (
            <div key={p.name} className={cn("relative rounded-2xl overflow-hidden border bg-surface", p.featured && "bg-gradient-to-b from-primary to-surface")}>
              {p.featured && <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-brand" />}
              <Reveal delay={i * 90} className="flex h-full flex-col px-5 py-10 sm:px-9 md:py-14">
                <h2 className="text-[17px] font-medium">{p.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-8 text-5xl font-medium tracking-[-0.045em]">{p.price}<span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground">/ month</span></p>
                <Button asChild size="lg" variant={p.featured ? "default" : "secondary"} className="mt-8 h-11"><Link href={i?"/contact":"/signup"}>{i?"Ask about "+p.name:"Start free"}</Link></Button>
                <ul className="mt-9 space-y-3.5 border-t border-dashed pt-8 text-sm">{p.features.map(f => <li key={f} className="flex gap-3"><Check aria-hidden className="size-5 shrink-0 text-brand" />{f}</li>)}</ul>
              </Reveal>
            </div>
          ))}
        </Frame>
      )}
      {d && (<>
        <Frame>
          <SectionHeading eyebrow="In detail" title="What you get." />
          <CellGrid className="md:grid-cols-2">
            {d.points.map((p, i) => (
              <div key={p.title} className={cell}>
                <Reveal delay={(i % 2) * 90} className="flex gap-4 px-5 py-9 sm:px-10">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                  <div><h3 className="font-medium tracking-tight">{p.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{p.description}</p></div>
                </Reveal>
              </div>
            ))}
          </CellGrid>
        </Frame>
        <Faq group={path} eyebrow="Questions" title="Common questions." items={d.faq} />
      </>)}
      {(page.kind === "pricing" || page.eyebrow === "Product") && <ClosingCta />}
    </>
  )
}
