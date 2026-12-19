"use client"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"

export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null)
  const path = usePathname()
  useEffect(() => {
    if (/^\/(demo|workspaces|admin)/.test(location.pathname)) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const l = new Lenis({ duration: 1.05, anchors: true })
    lenis.current = l
    let id = requestAnimationFrame(function tick(t) { l.raf(t); id = requestAnimationFrame(tick) })
    return () => { cancelAnimationFrame(id); l.destroy(); lenis.current = null }
  }, [])
  useEffect(() => { lenis.current?.scrollTo(0, { immediate: true }) }, [path])
  return null
}
