"use client"
import { usePathname } from "next/navigation"

/** The marketing menu and footer are hidden inside the signed-in dashboard, which has its own top bar. */
export function ChromeGate({ nav, footer, children }: { nav: React.ReactNode; footer: React.ReactNode; children: React.ReactNode }) {
  const app = /^\/(workspaces|demo|admin\/platform)/.test(usePathname())
  return <>{!app && nav}<main>{children}</main>{!app && footer}</>
}
