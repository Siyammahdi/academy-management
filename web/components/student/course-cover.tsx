import { cn } from '@/lib/utils'
import { courseThumbnailUrl } from '@/lib/api-client'

/** Deterministic brand covers when a course has no uploaded thumbnail. */
const THEMES = [
  {
    surface: 'bg-primary',
    ink: 'text-primary-foreground',
    rule: 'border-primary-foreground/20',
  },
  {
    surface: 'bg-primary-strong',
    ink: 'text-primary-foreground',
    rule: 'border-primary-foreground/20',
  },
  {
    surface: 'bg-primary-wash',
    ink: 'text-primary-strong',
    rule: 'border-border',
  },
  {
    surface: 'bg-secondary',
    ink: 'text-foreground',
    rule: 'border-input',
  },
] as const

function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export function courseInitials(title: string): string {
  const parts = title.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'AN'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
}

interface CourseCoverProps {
  courseId: string
  title: string
  className?: string
  compact?: boolean
  /** When true, loads the stored cover from GET /courses/:id/thumbnail. */
  hasThumbnail?: boolean
  /** Cache-bust query when the cover changes. */
  updatedAt?: string
}

function BrandCover({
  courseId,
  title,
  className,
  compact,
}: {
  courseId: string
  title: string
  className?: string
  compact?: boolean
}) {
  const theme = THEMES[hashId(courseId) % THEMES.length]!
  const initials = courseInitials(title)

  return (
    <div
      className={cn(
        'relative overflow-hidden',
        theme.surface,
        theme.ink,
        className,
      )}
      aria-hidden
    >
      <div
        className={cn(
          'relative flex h-full flex-col justify-between p-4',
          compact && 'p-3',
        )}
      >
        <div className={cn('border-b pb-2', theme.rule)}>
          <span
            className={cn(
              'font-display font-medium tracking-tight',
              compact ? 'text-lg' : 'text-2xl sm:text-3xl',
            )}
          >
            {initials}
          </span>
        </div>
        {!compact ? (
          <span className="line-clamp-2 max-w-[92%] text-xs font-medium opacity-85 sm:text-sm">
            {title}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export function CourseCover({
  courseId,
  title,
  className,
  compact = false,
  hasThumbnail = false,
  updatedAt,
}: CourseCoverProps) {
  if (hasThumbnail && courseId !== 'empty') {
    return (
      <div
        className={cn('relative overflow-hidden bg-muted', className)}
        aria-hidden
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- API-served binary, not a static asset */}
        <img
          src={courseThumbnailUrl(courseId, updatedAt)}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    )
  }

  return (
    <BrandCover
      courseId={courseId}
      title={title}
      className={className}
      compact={compact}
    />
  )
}
