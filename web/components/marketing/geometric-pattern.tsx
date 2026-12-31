import { useId } from 'react'

import { cn } from '@/lib/utils'

/**
 * Subtle flat Islamic geometric 8-point star lattice accent.
 * Pure inline SVG stroke pattern — zero gradients, glow, or blur.
 */
export function GeometricPattern({
  className,
  opacity = 0.08,
}: {
  className?: string
  opacity?: number
}) {
  const rawId = useId()
  const patternId = `geo-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <svg
      aria-hidden
      className={cn('pointer-events-none select-none', className)}
      style={{ opacity }}
      width="100%"
      height="100%"
    >
      <defs>
        <pattern
          id={patternId}
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" stroke="currentColor" strokeWidth="0.9">
            <rect x="14" y="14" width="36" height="36" />
            <rect
              x="14"
              y="14"
              width="36"
              height="36"
              transform="rotate(45 32 32)"
            />
            <circle cx="32" cy="32" r="4" />
            <path d="M32 0V14M32 50V64M0 32H14M50 32H64" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  )
}
