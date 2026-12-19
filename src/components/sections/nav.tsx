"use client"
import {Glass} from "@/components/glass"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { usePathname } from "next/navigation"
import { House, Command, Compass, Layers, LifeBuoy, Menu } from "lucide-react"
import { site } from "@/config/site"
import { NavAccount } from "@/components/nav-account"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const tabs = [
  { label: "Home", href: "/", icon: House },
  { label: "Features", href: "/features", icon: Command },
  { label: "Pricing", href: "/pricing", icon: Layers },
  { label: "Resources", href: "/resources", icon: Compass },
  { label: "Support", href: "/contact", icon: LifeBuoy },
]
export function Nav() {
  const path = usePathname()
  const [sheet, setSheet] = useState(false)
  const current = path.startsWith("/product/")
    ? "/features"
    : tabs.some((t) => t.href === path)
      ? path
      : "/resources"
  const links = tabs.map(({ href, label, icon: Icon }) => (
    <Link
      className="nav-tab"
      key={href}
      aria-current={current === href ? "page" : undefined}
      href={href}
    >
      <Icon aria-hidden />
      {label}
    </Link>
  ))
  return (
    <header className="ocean-nav">
      <Glass className="nav-capsule">
        <Link href="/" className="nav-brand">
          <Image src={site.logo} alt="" width={60} height={60} priority />
          {site.name}
        </Link>
        <nav aria-label="Main" className="nav-tabs">
          {links}
        </nav>
        <div className="nav-actions">
          <NavAccount signup={{ ...site.nav.signup, label: "Join Ocevia" }} />
          <Sheet open={sheet} onOpenChange={setSheet}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="size-10 rounded-full bg-transparent lg:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetTitle className="mb-6 font-semibold">Ocevia</SheetTitle>
              <nav className="mobile-nav" aria-label="Mobile">
                {links.map((l) => (
                  <SheetClose key={l.key} asChild>
                    {l}
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Glass>
    </header>
  )
}
