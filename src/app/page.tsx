import Link from "next/link"
import { home } from "@/config/details"
import { Faq } from "@/components/sections/faq"
import { HowItWorks } from "@/components/sections/how-it-works"
import { OceanHero } from "@/components/ocean-hero"
import { site, pages } from "@/config/site"
import { icon } from "@/components/icons"
import { ArrowUpRight } from "lucide-react"
export default function Home() {
  const product = site.nav.items[0].links!
  const pricing = pages.pricing
  return (
    <>
      <OceanHero />
      <section id="tools" className="band">
        <small>Workspace tools</small>
        <h2>From first shift to promotion.</h2>
        <div className="tiles">
          {product.slice(1, 7).map((p) => {
            const I = icon(p.icon)
            return (
              <Link prefetch={false} key={p.href} href={p.href}>
                <ArrowUpRight size={18} className="float-right" />
                <I size={25} />
                <h3>{p.title}</h3>
                <p>{p.description}</p>
              </Link>
            )
          })}
        </div>
      </section>
      <HowItWorks />
      <section className="band">
        <small>Membership</small>
        <h2>Start on Shore.</h2>
        <div className="tiles">
          {pricing.kind === "pricing" &&
            pricing.plans.map((p) => (
              <Link prefetch={false} key={p.name} href="/pricing">
                <ArrowUpRight className="float-right" />
                <small>{p.name}</small>
                <h3>{p.price}</h3>
                <p>{p.description}</p>
              </Link>
            ))}
        </div>
        <p className="mt-5">
          Planned monthly prices. Premium access is currently granted by Ocevia staff.
        </p>
      </section>
      <Faq group="home" {...home.faq} />
    </>
  )
}
