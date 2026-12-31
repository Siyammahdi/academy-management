'use client'

import { useEffect, useState } from 'react'

import { usePrefersReducedMotion } from '@/lib/gsap/use-prefers-reduced-motion'

/** Flat 2px emerald scroll progress bar across the top edge (transform-only). */
export function LandingScrollProgress() {
  const reducedMotion = usePrefersReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reducedMotion) return
    let raf = 0

    function update() {
      raf = 0
      const scrollTop = window.scrollY
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)))
    }

    function onScroll() {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reducedMotion])

  if (reducedMotion) return null

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
    >
      <div
        className="h-full origin-left bg-emerald-mid will-change-transform"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  )
}
