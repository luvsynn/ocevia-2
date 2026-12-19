import { cn } from "@/lib/utils"
import { RevealText } from "@/components/reveal"

/** Full-bleed band with the bordered center column shared by every section and page. */
export function Frame({ className, innerClassName, children }: { className?: string; innerClassName?: string; children: React.ReactNode }) {
  return (
    <section className={cn("sea-frame px-3 sm:px-6", className)}>
      <div className={cn("mx-auto max-w-[74rem]", innerClassName)}>{children}</div>
    </section>
  )
}

export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-[13px] text-muted-foreground">
      <span className="size-1.5 rounded-full bg-brand shadow-[0_0_10px_2px_var(--dot-glow)]" />{children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="px-5 py-16 sm:px-10 md:py-20">
      <Badge>{eyebrow}</Badge>
      <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
        <h2 className="text-balance text-3xl font-medium leading-[1.12] tracking-[-0.04em] md:text-[2.6rem]"><RevealText>{title}</RevealText></h2>
        {description && <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}

/** Cell in a dashed grid. Wrap cells in <CellGrid> so outer edges are clipped. */
export const cell = "rounded-2xl border bg-surface"
export function CellGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className="overflow-hidden"><div className={cn("gap-4 grid pb-8", className)}>{children}</div></div>
}
