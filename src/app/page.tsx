import Link from "next/link"
import { ArrowUpRight, ArrowRight, CalendarDays, Clock3, RefreshCw, Check } from "lucide-react"
import { OceanHero } from "@/components/ocean-hero"
import { home } from "@/config/details"

export default function Home() {
  return (
    <>
      <OceanHero />
      <section className="highlights" aria-labelledby="tools">
        <div className="section-line">
          <h2 id="tools">Inside your workspace</h2>
          <Link href="/features">
            All features <ArrowRight size={16} />
          </Link>
        </div>
        <div className="feature-strip">
          <Link href="/product/activity">
            <div className="mini" aria-hidden>
              <Clock3 /> On shift <span className="running">01:24:36</span>
            </div>
            <h3>
              Shift tracking <ArrowUpRight />
            </h3>
            <p>Clock in from Discord or the dashboard and see who’s on duty.</p>
          </Link>
          <Link href="/product/sessions">
            <div className="mini" aria-hidden>
              <CalendarDays /> Staff training <span>4:00 PM</span>
            </div>
            <h3>
              Sessions <ArrowUpRight />
            </h3>
            <p>Schedule a training session and let the host confirm attendance.</p>
          </Link>
          <Link href="/product/discord-bot">
            <div className="mini" aria-hidden>
              <RefreshCw /> Supervisor{" "}
              <span>
                <Check size={15} /> Synced
              </span>
            </div>
            <h3>
              Discord roles <ArrowUpRight />
            </h3>
            <p>Match Discord roles to Roblox ranks as staff move up.</p>
          </Link>
        </div>
        <div className="quick-start">
          <div>
            <h2>Getting started</h2>
            <Link href="/pricing">
              Compare plans <ArrowRight size={16} />
            </Link>
          </div>
          <div>
            {[0, 1, 3].map((i) => {
              const item = home.faq.items[i]
              return (
                <details key={i} name="setup">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
