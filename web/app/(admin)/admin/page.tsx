'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BookOpenIcon,
  ClipboardCheckIcon,
  LayersIcon,
  RefreshCwIcon,
  UsersIcon,
} from 'lucide-react'

import { AdminHomeSkeleton } from '@/components/admin/admin-home-skeleton'
import { PendingVerifyStrip } from '@/components/teacher/pending-verify-strip'
import { WorkspaceHero } from '@/components/layout/workspace-hero'
import { Button } from '@/components/ui/button'
import { getMe, type AuthUser } from '@/lib/auth'
import { formatMoney } from '@/lib/format'
import {
  formatDhakaClock,
  formatDhakaToday,
} from '@/lib/student-dashboard'
import {
  getStudentCount,
  listBatches,
  listCourses,
  listPendingPayments,
  listReportsOutstanding,
  listReportsRevenue,
  type OutstandingReport,
  type PendingPayment,
  type RevenueReport,
} from '@/lib/api-client'
import { cn } from '@/lib/utils'

const PREVIEW_LIMIT = 5

interface AdminHomeData {
  user: AuthUser
  studentCount: number
  courseTotal: number
  activeBatchCount: number
  pending: PendingPayment[]
  pendingTotal: number
  revenue: RevenueReport
  outstanding: OutstandingReport
}

async function fetchHomeData(): Promise<AdminHomeData> {
  const [
    user,
    coursesPage,
    enrollingMeta,
    runningMeta,
    pendingPage,
    students,
    revenue,
    outstanding,
  ] = await Promise.all([
    getMe(),
    listCourses(1, 1),
    listBatches({ status: 'enrolling', limit: 1 }),
    listBatches({ status: 'running', limit: 1 }),
    listPendingPayments(1, PREVIEW_LIMIT),
    getStudentCount(),
    listReportsRevenue({}),
    listReportsOutstanding({ page: 1, limit: 1 }),
  ])

  return {
    user,
    studentCount: students.count,
    courseTotal: coursesPage.meta.total,
    activeBatchCount: enrollingMeta.meta.total + runningMeta.meta.total,
    pending: pendingPage.data,
    pendingTotal: pendingPage.meta.total,
    revenue,
    outstanding,
  }
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminHomeData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [clock, setClock] = useState(() => formatDhakaClock())

  async function reload(): Promise<void> {
    try {
      setData(await fetchHomeData())
      setError(null)
    } catch {
      setError('The academy dashboard could not be loaded. Try again.')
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
          setError('The academy dashboard could not be loaded. Try again.')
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
    return <AdminHomeSkeleton />
  }

  const metrics = [
    {
      key: 'students',
      label: 'Students',
      value: data.studentCount,
      hint: 'View directory',
      href: '/admin/students',
      icon: UsersIcon,
      tone: 'brand' as const,
    },
    {
      key: 'courses',
      label: 'Courses',
      value: data.courseTotal,
      hint: 'Manage catalog',
      href: '/admin/courses',
      icon: BookOpenIcon,
      tone: 'wash' as const,
    },
    {
      key: 'batches',
      label: 'Active batches',
      value: data.activeBatchCount,
      hint: 'Enrolling + running',
      href: '/admin/batches',
      icon: LayersIcon,
      tone: 'calm' as const,
    },
    {
      key: 'pending',
      label: 'Pending payments',
      value: data.pendingTotal,
      hint: data.pendingTotal === 0 ? 'None waiting' : 'Needs verify',
      href: '/admin/payments',
      icon: ClipboardCheckIcon,
      tone: data.pendingTotal > 0 ? ('warm' as const) : ('calm' as const),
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
        user={data.user}
        description={
          data.pendingTotal > 0
            ? `${data.pendingTotal} manual payment${data.pendingTotal === 1 ? '' : 's'} waiting for verification.`
            : 'Enrollments, payments, and student records.'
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
              render={<Link href="/admin/payments" />}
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
                <span
                  className={cn('truncate text-xs font-medium', tone.muted)}
                >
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

      <PendingVerifyStrip
        key={`${data.pendingTotal}-${data.pending.map((p) => p.id).join(',')}`}
        initial={data.pending}
        total={data.pendingTotal}
        queueHref="/admin/payments"
        onChanged={() => {
          void reload()
        }}
      />

      <section className="grid min-w-0 gap-3 sm:grid-cols-2">
        <Link
          href="/admin/reports"
          className="rounded-xl bg-muted/50 p-4 transition-colors hover:bg-muted/80 sm:p-5"
        >
          <p className="text-xs font-medium text-muted-foreground">
            Revenue (this month)
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-strong sm:text-3xl">
            {formatMoney(data.revenue.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Open reports
          </p>
        </Link>

        <Link
          href="/admin/reports"
          className="rounded-xl bg-muted/50 p-4 transition-colors hover:bg-muted/80 sm:p-5"
        >
          <p className="text-xs font-medium text-muted-foreground">
            Outstanding balance
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-primary-strong sm:text-3xl">
            {formatMoney(data.outstanding.totalOutstanding)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {data.outstanding.dueCount} open due
            {data.outstanding.dueCount === 1 ? '' : 's'} · Open reports
          </p>
        </Link>
      </section>
    </div>
  )
}
