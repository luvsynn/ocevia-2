"use client"
import Link from "next/link"
import { useState } from "react"
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Users,
  LayoutDashboard,
  Shield,
  Settings,
  ChartNoAxesColumn,
  Waves,
  Clock3,
  ChevronDown,
} from "lucide-react"
export function Current() {
  return (
    <svg className="current" viewBox="0 0 1440 610" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="sea">
          <stop stopColor="#407cff" />
          <stop offset=".34" stopColor="#2379fe" />
          <stop offset=".63" stopColor="#60eafa" />
          <stop offset=".88" stopColor="#357aff" />
          <stop offset="1" stopColor="#55daff" />
        </linearGradient>
      </defs>
      {Array.from({ length: 54 }, (_, i) => (
        <path
          key={i}
          d={
            "M-100 " +
            (350 + i * 5) +
            " C260 " +
            (830 - i * 4) +
            " 505 " +
            (265 + 6 * i) +
            " 840 " +
            (488 + i * 2) +
            " S1220 " +
            (580 - 11 * i) +
            " 1560 " +
            (145 + i * 6)
          }
          stroke="url(#sea)"
          strokeOpacity={0.1 + Math.sin(i * 0.063) * 0.52}
          strokeWidth={i % 9 === 0 ? 1.5 : 0.72}
          fill="none"
        />
      ))}
    </svg>
  )
}
export function Graph({ values }: { values: number[] }) {
  const max = Math.max(1, ...values)
  const pts = values.map((n, i) => [i * 70, 112 - (100 * n) / max])
  const d = pts.reduce(
    (s, [x, y], i) =>
      i
        ? s + " C" + (x - 32) + " " + pts[i - 1][1] + " " + (x - 38) + " " + y + " " + x + " " + y
        : "M0 " + y,
    "",
  )
  return (
    <svg viewBox="-6 0 432 128" width="100%" role="img" aria-label={"Daily totals " + values.join(", ")}>
      <defs>
        <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#297bff" stopOpacity=".55" />
          <stop offset="1" stopColor="#297bff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[15, 47, 79, 111].map((y) => (
        <path key={y} d={"M0 " + y + "H420"} stroke="#293e5a" strokeDasharray="4 5" />
      ))}
      <path fill="url(#area)" d={d + " L420 125H0Z"} />
      <path d={d} stroke="#50abff" strokeWidth="3" fill="none" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4} stroke="#91e8ff" strokeWidth={2} fill="#2168e4">
          <title>{values[i]}</title>
        </circle>
      ))}
    </svg>
  )
}
export function OceanHero() {
  const [metric, set] = useState(0)
  const data = [
    [32, 62, 45, 80, 65, 92, 82],
    [4, 9, 6, 5, 11, 8, 12],
    [60, 70, 83, 74, 78, 91, 86],
  ]
  return (
    <section className="hero">
      <Current />
      <div className="split">
        <div className="pitch">
          <small>
            <Waves size={18} /> Roblox community management
          </small>
          <h1>
            Your team.
            <br />
            <em>In sync.</em>
          </h1>
          <p>
            Run shifts, host sessions, and manage Roblox ranks from one workspace connected to Discord.
          </p>
          <div className="actions">
            <Link prefetch={false} className="go" href="/signup">
              Get started free <ArrowRight size={18} />
            </Link>
            <Link prefetch={false} href="/demo">
              Try the demo <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="preview">
          <div className="mock">
            <aside>
              <Waves />
              {[LayoutDashboard, Users, Activity, CalendarDays, Shield, Settings].map((I, i) => (
                <I key={i} />
              ))}
            </aside>
            <div className="mp">
              <div className="flex items-center gap-2">
                <span className="crest">A</span>Azure Studios <ChevronDown size={13} />
                <span className="demoTag">Demo</span>
              </div>
              <h2>Overview</h2>
              <div className="metrics">
                {["Total staff", "On shift", "Quota met"].map((x, i) => (
                  <button key={x} aria-pressed={metric === i} onClick={() => set(i)}>
                    {x}
                    <b>{["128", "12", "86%"][i]}</b>
                  </button>
                ))}
              </div>
              <article>
                <div className="flex items-center gap-2">
                  <ChartNoAxesColumn size={16} />
                  {["Staff activity", "Active shifts", "Quota completion"][metric]}
                  <span className="ml-auto font-normal">Last 7 days</span>
                </div>
                <Graph values={data[metric]} />
                <div className="flex justify-between">
                  {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </div>
              </article>
              <div className="flex items-center gap-2">
                <Clock3 size={16} />
                Staff training <span className="ml-auto">Today, 4:00 PM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
