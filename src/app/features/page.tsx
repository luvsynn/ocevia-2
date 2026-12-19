import Link from "next/link"
import { site } from "@/config/site"
import { icon } from "@/components/icons"
import { ArrowUpRight } from "lucide-react"
export const metadata = { title: "Features · Ocevia" }
export default function Features() {
  return (
    <section className="band index-page">
      <h1>Workspace features</h1>
      <div className="feature-index">
        {site.nav.items[0]
          .links!.filter((l) => l.href !== "/product/selling")
          .map((l) => {
            const I = icon(l.icon)
            return (
              <Link href={l.href} key={l.href}>
                <I />
                <span>
                  {l.title}
                  <small>{l.description}</small>
                </span>
                <ArrowUpRight />
              </Link>
            )
          })}
        <Link href="/demo">
          Try the workspace <ArrowUpRight />
        </Link>
      </div>
    </section>
  )
}
