import type { ReactNode } from 'react'
import Link from 'next/link'
import {
  BookOpenIcon,
  GraduationCapIcon,
  WalletIcon,
} from 'lucide-react'

import { AcademyLogo } from '@/components/brand/academy-logo'
import { cn } from '@/lib/utils'

interface AuthShellProps {
  children: ReactNode
  title: string
  description: string
  /** Small brand line above the title — e.g. greeting. */
  eyebrow?: string
  footer?: ReactNode
  className?: string
}

const HIGHLIGHTS = [
  {
    label: 'Enroll',
    hint: 'Join a batch',
    icon: GraduationCapIcon,
    tone: 'bg-primary text-primary-foreground',
    iconTone: 'bg-primary-foreground/15',
  },
  {
    label: 'Dues',
    hint: 'Per course',
    icon: WalletIcon,
    tone: 'bg-status-pending-bg text-status-pending',
    iconTone: 'bg-status-pending/15',
  },
  {
    label: 'Records',
    hint: 'Payment history',
    icon: BookOpenIcon,
    tone: 'bg-status-paid-bg text-status-paid',
    iconTone: 'bg-status-paid/15',
  },
] as const

export function AuthShell({
  children,
  title,
  description,
  eyebrow,
  footer,
  className,
}: AuthShellProps) {
  return (
    <div className="flex min-h-svh flex-col overflow-x-hidden bg-background">
      {/* Top bar */}
      <header
        className="flex items-center justify-between border-b border-border bg-background px-4 pb-3 sm:px-6 lg:px-10"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
        >
          <AcademyLogo size={36} decorative priority />
          <span className="hidden sm:inline">An Nahda Academy</span>
          <span className="sm:hidden">An Nahda</span>
        </Link>
        <span className="rounded-md border border-border bg-primary-wash px-2.5 py-1 text-xs font-medium tracking-wider text-primary-strong uppercase">
          Student portal
        </span>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:px-10 lg:py-14">
        {/* Brand column */}
        <section className="space-y-6 lg:space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-[0.18em] text-primary-strong uppercase">
              Enrollment &amp; billing
            </p>
            <h2 className="font-display text-4xl leading-[1.06] font-normal tracking-tight text-balance text-foreground sm:text-5xl">
              Enrollment and fee records in one clear portal.
            </h2>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              Live classes run on Zoom and Telegram. Sign in to view your
              enrollments, pay dues, and track payment records.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {HIGHLIGHTS.map(({ label, hint, icon: Icon }) => (
              <div
                key={label}
                className="rounded-lg border border-border bg-primary-wash p-3 sm:p-4"
              >
                <span className="mb-2 flex size-8 items-center justify-center rounded-md bg-background text-primary-strong sm:size-9">
                  <Icon className="size-4" />
                </span>
                <p className="text-sm font-semibold text-foreground sm:text-base">
                  {label}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
              </div>
            ))}
          </div>

          <p className="hidden text-xs text-muted-foreground lg:block">
            © {new Date().getFullYear()} An Nahda Academy
          </p>
        </section>

        {/* Form card */}
        <main
          className={cn(
            'w-full rounded-xl border border-border bg-background p-5 shadow-xs sm:p-7 lg:p-8',
            className,
          )}
          style={{
            paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
          }}
        >
          <div className="mb-6 space-y-2 sm:mb-8">
            {eyebrow ? (
              <p className="text-sm font-medium text-primary-strong">{eyebrow}</p>
            ) : null}
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          {children}

          {footer ? (
            <div className="mt-6 text-center text-sm text-muted-foreground sm:mt-8">
              {footer}
            </div>
          ) : null}
        </main>
      </div>
    </div>
  )
}
