/* eslint-disable @next/next/no-img-element */
import {Current} from "./ocean-hero"
import Link from "next/link"
import { AlertCircle } from "lucide-react"
import { site } from "@/config/site"
import { Button } from "@/components/ui/button"

const rise = "animate-in fade-in slide-in-from-bottom-3 fill-mode-both duration-700 motion-reduce:animate-none"

/** Centered framed sign-in card shared by the guest pages and the admin desk. */
export function AuthCard({ badge, title, subtitle, button, note, error, foot }: {
  badge: React.ReactNode; title: React.ReactNode; subtitle: string
  button: { label: string; href: string; icon: React.ReactNode }
  note?: string; error?: string; foot?: React.ReactNode
}) {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-3.5rem)] items-center justify-center overflow-hidden px-4 py-14 sm:px-6">
      <Current/><div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_55%_at_50%_30%,var(--primary)_0%,transparent_75%)] opacity-70" />
      <div className={`${rise} w-full max-w-[26rem] overflow-hidden rounded-2xl border bg-surface/90 shadow-[0_30px_80px_-30px_var(--glow)] backdrop-blur`}>
        <div aria-hidden className="relative h-44 overflow-hidden border-b border-dashed">
          <div className="absolute left-1/2 top-[3.6rem] -translate-x-1/2">
            {[88, 156, 232, 320, 420].map((s, i) => (
              <span key={s} style={{ width: s, height: s, animationDelay: `${i * 0.6}s` }}
                className="ring-pulse absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brand/25" />
            ))}
          </div>
          <div className="absolute left-1/2 top-[3.6rem] flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-brand/30 bg-primary shadow-[0_0_40px_-6px_var(--glow)]">
            <img src={site.logo} alt="" className="size-8" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" />
        </div>

        <div className="px-7 pb-8 pt-6 text-center sm:px-9">
          <span className="mx-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs text-muted-foreground">{badge}</span>
          <h1 className="mt-4 text-balance text-[1.7rem] font-medium leading-tight tracking-[-0.04em]">{title}</h1>
          <p className="mx-auto mt-2.5 max-w-xs text-pretty text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
          {error && (
            <p role="alert" className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#f2879b]/30 bg-[#f2879b]/10 px-3.5 py-3 text-left text-[13px] leading-snug text-[#f6a9b8]">
              <AlertCircle aria-hidden className="mt-px size-4 shrink-0" />{error}
            </p>
          )}
          <Button asChild size="lg" className="mt-6 h-11 w-full">
            {/* plain link on purpose: this route redirects off-site */}
            <a href={button.href}>{button.icon}{button.label}</a>
          </Button>
          {note && <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{note}</p>}
          {foot && <div className="mt-6 space-y-2 text-xs text-muted-foreground">{foot}</div>}
        </div>
      </div>
    </section>
  )
}

export const TermsLine = () => (
  <p>By continuing you agree to our <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">Terms</Link> and <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">Privacy Policy</Link>.</p>
)
