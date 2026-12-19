/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { site } from "@/config/site"
import { Frame } from "@/components/frame"
import { Reveal } from "@/components/reveal"
import { Button } from "@/components/ui/button"

export function ClosingCta() {
  const c = site.cta
  return (
    <Frame innerClassName="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_100%_100%,var(--primary)_0%,transparent_70%)]" />
      <Reveal className="px-5 pb-24 pt-16 sm:px-10 md:pb-32 md:pt-20">
        <img src={site.logo} alt="" className="size-12 rounded-full" />
        <h2 className="mt-9 text-balance text-4xl font-medium tracking-[-0.045em] md:text-[3.75rem] md:leading-[1.06]">{c.title}</h2>
        <p className="mt-6 max-w-[30rem] text-pretty text-[17px] leading-relaxed text-muted-foreground">{c.description}</p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11 px-5"><Link href={c.primary.href}>{c.primary.label}</Link></Button>
          <Button asChild size="lg" variant="secondary" className="h-11 px-5"><Link href={c.secondary.href}>{c.secondary.label}</Link></Button>
        </div>
      </Reveal>
    </Frame>
  )
}
