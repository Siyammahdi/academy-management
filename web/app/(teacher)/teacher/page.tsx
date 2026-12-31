'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangleIcon,
  ClipboardCheckIcon,
  RefreshCwIcon,
  UsersIcon,
} from 'lucide-react'

import {
  TeacherFocusCard,
  resolveTeacherFocus,
} from '@/components/teacher/teacher-focus-card'
import { TeacherBatchShelf } from '@/components/teacher/teacher-batch-shelf'
import { TeacherHomeSkeleton } from '@/components/teacher/teacher-home-skeleton'
import { PendingVerifyStrip } from '@/components/teacher/pending-verify-strip'
import { WorkspaceHero } from '@/components/layout/workspace-hero'
import { Button } from '@/components/ui/button'
import { getMe, type AuthUser } from '@/lib/auth'
import {
  formatDhakaClock,
  formatDhakaToday,
} from '@/lib/student-dashboard'
import {
  getAtRiskCount,
  getTaughtBatches,
  listCourses,
  listPendingPayments,
  type BatchWithSeats,
  type Course,
  type PendingPayment,
} from '@/lib/api-client'
import { cn } from '@/lib/utils'

const PREVIEW_LIMIT = 5

interface TeacherHomeData {
  user: AuthUser
  batches: BatchWithSeats[]
  pending: PendingPayment[]
  pendingTotal: number
  atRiskCount: number
  courseById: Map<string, Pick<Course, 'title' | 'hasThumbnail' | 'updatedAt'>>
  studentSeatsFilled: number
}

async function fetchHomeData(): Promise<TeacherHomeData> {
  const [user, batches, pendingPage, atRisk, courses] = await Promise.all([
    getMe(),
    getTaughtBatches(),
    listPendingPayments(1, PREVIEW_LIMIT),
    getAtRiskCount(),
    listCourses(1, 100),
  ])

  const courseById = new Map(
    courses.data.map((c) => [
      c.id,
      {
        title: c.title,
        hasThumbnail: c.hasThumbnail,
        updatedAt: c.updatedAt,
      },
    ]),
  )

  const studentSeatsFilled = batches.reduce(
    (sum, b) => sum + Math.max(0, b.capacity - b.seatsRemaining),
    0,
  )

  return {
    user,
    batches,
    pending: pendingPage.data,
    pendingTotal: pendingPage.meta.total,
    atRiskCount: atRisk.count,
    courseById,
    studentSeatsFilled,
  }
}

export default function TeacherOverviewPage() {
  const [data, setData] = useState<TeacherHomeData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [clock, setClock] = useState(() => formatDhakaClock())

  async function reload(): Promise<void> {
    try {
      setData(await fetchHomeData())
      setError(null)
    } catch {
      setError('The teacher portal could not be loaded. Try again.')
    }
  }

  useEffect(() => {
    let cancelled = false
    fetchHomeData()
      .then((next) => {
        if (!cancelled) {
          setData(next)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('The teacher portal could not be loaded. Try again.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatDhakaClock())
    }, 30_000)
    return () => window.clearInterval(id)
  }, [])

  if (error && !data) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <div
          role="alert"
          className="w-full rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {error}
        </div>
        <Button
          className="min-h-11 w-full sm:w-auto"
          variant="outline"
          onClick={() => {
            void reload()
          }}
        >
          <RefreshCwIcon />
          Try again
        </Button>
      </div>
    )
  }

  if (!data) {
    return <TeacherHomeSkeleton />
  }

  const {
    user,
    batches,
    pending,
    pendingTotal,
    atRiskCount,
    courseById,
    studentSeatsFilled,
  } = data

  const runningCount = batches.filter((b) => b.status === 'running').length
  const focus = resolveTeacherFocus({
    pending,
    pendingTotal,
    atRiskCount,
  })

  const metrics = [
    {
      key: 'batches',
      label: 'Assigned batches',
      value: batches.length,
      hint: `${runningCount} running`,
      tone: 'brand' as const,
      href: '/teacher/batches',
      icon: UsersIcon,
    },
    {
      key: 'students',
      label: 'Occupied seats',
      value: studentSeatsFilled,
      hint: 'Across your batches',
      tone: 'wash' as const,
      href: '/teacher/batches',
      icon: UsersIcon,
    },
    {
      key: 'pending',
      label: 'Pending verifications',
      value: pendingTotal,
      hint: pendingTotal === 0 ? 'Queue clear' : 'Needs review',
      tone: pendingTotal > 0 ? ('warm' as const) : ('calm' as const),
      href: '/teacher/payments',
      icon: ClipboardCheckIcon,
    },
    {
      key: 'penalty',
      label: 'In penalty',
      value: atRiskCount,
      hint: atRiskCount === 0 ? 'None' : 'Admin resolves',
      tone: atRiskCount > 0 ? ('warm' as const) : ('calm' as const),
      href: '/teacher/batches',
      icon: AlertTriangleIcon,
    },
  ]

  const toneClass = {
    brand: {
      tile: 'bg-primary text-primary-foreground',
      muted: 'text-primary-foreground/75',
      icon: 'bg-primary-foreground/15',
    },
    warm: {
      tile: 'bg-status-pending-bg text-foreground',
      muted: 'text-muted-foreground',
      icon: 'bg-status-pending/15 text-status-pending',
    },
    wash: {
      tile: 'bg-primary-wash text-primary-strong',
      muted: 'text-muted-foreground',
      icon: 'bg-primary/15 text-primary-strong',
    },
    calm: {
      tile: 'bg-status-paid-bg text-foreground',
      muted: 'text-muted-foreground',
      icon: 'bg-status-paid/15 text-status-paid',
    },
  }

  return (
    <div className="flex min-w-0 flex-col gap-5 sm:gap-7">
      <WorkspaceHero
        user={user}
        description={
          runningCount > 0
            ? `${runningCount} running batch${runningCount === 1 ? '' : 'es'} assigned to you. Verify manual payments and view student rosters.`
            : 'Verify manual payments and view student rosters for your assigned batches.'
        }
        aside={
          <div className="shrink-0 rounded-xl bg-background/80 px-2.5 py-1.5 text-right sm:px-3 sm:py-2">
            <p className="font-heading text-sm font-semibold tabular-nums text-foreground sm:text-lg">
              {clock}
            </p>
            <p className="hidden text-xs text-muted-foreground sm:block">
              {formatDhakaToday()}
            </p>
          </div>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              className="min-h-11"
              render={<Link href="/teacher/payments" />}
            >
              <ClipboardCheckIcon />
              Verify payments
            </Button>
            <Button
              variant="ghost"
              className="min-h-11 text-muted-foreground"
              onClick={() => {
                void reload()
              }}
            >
              <RefreshCwIcon />
              Refresh
            </Button>
          </div>
        }
      />

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {error}
        </div>
      ) : null}

      <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-4">
        {metrics.map((metric) => {
          const tone = toneClass[metric.tone]
          const Icon = metric.icon
          return (
            <Link
              key={metric.key}
              href={metric.href}
              className={cn(
                'rounded-xl p-3 transition-transform active:scale-[0.98] sm:p-4',
                tone.tile,
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    'flex size-7 items-center justify-center rounded-lg sm:size-8',
                    tone.icon,
                  )}
                >
                  <Icon className="size-3.5 sm:size-4" />
                </span>
                <span className={cn('truncate text-xs font-medium', tone.muted)}>
                  {metric.label}
                </span>
              </div>
              <p className="mt-2 font-heading text-xl font-semibold tabular-nums tracking-tight sm:mt-3 sm:text-3xl">
                {metric.value}
              </p>
              <p className={cn('mt-0.5 truncate text-xs', tone.muted)}>
                {metric.hint}
              </p>
            </Link>
          )
        })}
      </div>

      <TeacherFocusCard focus={focus} />

      <PendingVerifyStrip
        key={`${pendingTotal}-${pending.map((p) => p.id).join(',')}`}
        initial={pending}
        total={pendingTotal}
        onChanged={() => {
          void reload()
        }}
      />

      {atRiskCount > 0 ? (
        <div className="flex flex-col gap-3 rounded-xl bg-status-overdue-bg p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-status-overdue/15 text-status-overdue">
              <AlertTriangleIcon className="size-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <p className="font-heading text-base font-semibold text-foreground">
                {atRiskCount} student{atRiskCount === 1 ? '' : 's'} in penalty
              </p>
              <p className="text-sm text-muted-foreground">
                Only an admin can reverse a penalty. Check the batch roster for details.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            className="min-h-11 shrink-0"
            render={<Link href="/teacher/batches" />}
          >
            Open batches
          </Button>
        </div>
      ) : null}

      <section className="min-w-0 space-y-3">
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
            Your batches
          </h2>
          <p className="text-sm text-muted-foreground">
            Open a batch to view its roster and status.
          </p>
        </div>
        <TeacherBatchShelf batches={batches} courseById={courseById} />
      </section>
    </div>
  )
}
