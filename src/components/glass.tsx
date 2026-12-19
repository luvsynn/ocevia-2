"use client"
import { type PointerEvent, type ReactNode } from "react"

// Keep the specular reflection local to the surface, without re-rendering its children.
export function Glass({ children, className }: { children: ReactNode; className: string }) {
  function reflect(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return
    const el = e.currentTarget,
      box = el.getBoundingClientRect()
    el.style.setProperty("--glint-x", e.clientX - box.left + "px")
    el.style.setProperty("--glint-y", e.clientY - box.top + "px")
  }
  return (
    <div className={className + " glass"} onPointerMove={reflect}>
      {children}
    </div>
  )
}
