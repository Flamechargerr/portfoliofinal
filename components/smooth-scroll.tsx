"use client"

import type React from "react"

import { useEffect } from "react"
import Lenis from "lenis"

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    })

    // Lazy sections above Contact change page height after the splash screen.
    // Hold an incoming contact link in place briefly, but yield to user input.
    let stopContactRestore = () => {}
    if (window.location.hash === "#contact") {
      const target = document.getElementById("contact")
      if (target) {
        const align = () => {
          if (location.hash !== "#contact") return
          const top = target.getBoundingClientRect().top
          if (Math.abs(top - 96) > 8) target.scrollIntoView({ behavior: "instant" })
        }
        const observer = new ResizeObserver(align)
        observer.observe(document.body)
        const anchorFrame = requestAnimationFrame(align)
        const events = ["wheel", "touchstart", "keydown", "hashchange"] as const
        const stop = () => {
          observer.disconnect()
          cancelAnimationFrame(anchorFrame)
          window.clearTimeout(timer)
          events.forEach(event => window.removeEventListener(event, stop))
        }
        const timer = window.setTimeout(() => { align(); stop() }, 4000)
        events.forEach(event => window.addEventListener(event, stop, { once: true, passive: true }))
        stopContactRestore = stop
      }
    }

    let frame: number
    function raf(time: number) {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }

    frame = requestAnimationFrame(raf)

      // Expose lenis on window so other components can reset it
      ; (window as any).__lenis = lenis

    return () => {
      stopContactRestore()
      cancelAnimationFrame(frame)
      delete (window as any).__lenis
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
