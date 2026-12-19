import Link from "next/link"
import { site } from "@/config/site"
import { home } from "@/config/details"
import { Faq } from "@/components/sections/faq"
export const metadata = { title: "Resources · Ocevia" }
export default function Resources() {
  return (
    <>
      <section className="band index-page">
        <h1>Resources</h1>
        <div className="resource-index">
          {site.footer.columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2>{col.title === "Resources" ? "Help" : col.title}</h2>
              {col.links.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
              {col.title === "Company" && <Link href="/admin">Admin</Link>}
            </nav>
          ))}
        </div>
      </section>
      <Faq group="general" {...home.faq} />
      <p className="mb-8 text-center text-sm text-muted-foreground">
        {site.footer.disclaimer}
      </p>
    </>
  )
}
