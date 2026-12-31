'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  CompassIcon,
  RefreshCwIcon,
  WalletIcon,
} from 'lucide-react'

import { CourseShelf } from '@/components/student/course-shelf'
import { DashboardMetrics } from '@/components/student/dashboard-metrics'
import { DashboardSkeleton } from '@/components/student/dashboard-skeleton'
import { DuesStrip } from '@/components/student/dues-strip'
import { OnboardingDashboard } from '@/components/student/onboarding-dashboard'
import { useStudentEnrollment } from '@/components/student/student-enrollment-provider'
import { WorkspaceHero } from '@/components/layout/workspace-hero'
import { PaymentModal } from '@/components/payments/payment-modal'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { getMe, type AuthUser } from '@/lib/auth'
import {
  formatDhakaClock,
  formatDhakaToday,
  openDuePeriods,
} from '@/lib/student-dashboard'
import {
  listMyBillingPeriods,
  type BillingPeriodWithContext,
} from '@/lib/api-client'
import { hasActiveEnrollment } from '@/lib/enrollment-access'

interface DashboardData {
  user: AuthUser
  periods: BillingPeriodWithContext[]
}

async function fetchEnrolledDashboard(): Promise<DashboardData> {
  const [user, periodResult] = await Promise.all([
    getMe(),
    listMyBillingPeriods(undefined, 1, 100),
  ])
  return {
    user,
    periods: periodResult.data,
  }
}

export default function StudentDashboardPage() {
  const {
    enrollments,
    applications,
    loading: enrollmentLoading,
    reload: reloadEnrollment,
  } = useStudentEnrollment()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [payingPeriod, setPayingPeriod] =
    useState<BillingPeriodWithContext | null>(null)
  const [clock, setClock] = useState(() => formatDhakaClock())
  const [onboardingUser, setOnboardingUser] = useState<AuthUser | null>(null)

  const isEnrolled = !enrollmentLoading && hasActiveEnrollment(enrollments)
  const enrollmentKey = enrollments
    .map((e) => `${e.id}:${e.status}`)
    .join(',')

  async function reload(): Promise<void> {
    try {
      await reloadEnrollment()
      if (!hasActiveEnrollment(enrollments)) {
        setOnboardingUser(await getMe())
        setError(null)
        return
      }
      setData(await fetchEnrolledDashboard())
      setError(null)
    } catch {
      setError('Your dashboard could not be loaded. Try again.')
    }
  }

  useEffect(() => {
    if (enrollmentLoading) return
    let cancelled = false

    if (!hasActiveEnrollment(enrollments)) {
      getMe()
        .then((user) => {
          if (!cancelled) {
            setOnboardingUser(user)
            setData(null)
            setError(null)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setError('Your dashboard could not be loaded. Try again.')
          }
        })
      return () => {
        cancelled = true
      }
    }

    fetchEnrolledDashboard()
      .then((next) => {
        if (!cancelled) {
          setData(next)
          setOnboardingUser(null)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Your dashboard could not be loaded. Try again.')
        }
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- enrollments read via key
  }, [enrollmentLoading, enrollmentKey])

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatDhakaClock())
    }, 30_000)
    return () => window.clearInterval(id)
  }, [])

  function currentPeriodFor(
    enrollmentId: string,
  ): BillingPeriodWithContext | undefined {
    return data?.periods
      .filter((p) => p.enrollmentId === enrollmentId)
      .sort((a, b) => b.periodMonth.localeCompare(a.periodMonth))[0]
  }

  if (error && !data && !onboardingUser) {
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

  if (
    enrollmentLoading ||
    (!isEnrolled && !onboardingUser) ||
    (isEnrolled && !data)
  ) {
    return <DashboardSkeleton />
  }

  if (!isEnrolled && onboardingUser) {
    return (
      <OnboardingDashboard
        user={onboardingUser}
        applications={applications}
        onRefresh={() => {
          void reload()
        }}
      />
    )
  }

  if (!data) {
    return <DashboardSkeleton />
  }

  const { user, periods } = data
  const openDues = openDuePeriods(periods)
  const pendingCount = periods.filter((p) => p.status === 'pending').length
  const activeCount = enrollments.filter((e) => e.status === 'active').length
  const pendingEnrollmentsCount = enrollments.filter(
    (e) => e.status === 'pending',
  ).length

  const sortedEnrollments = [...enrollments].sort((a, b) => {
    const rank = (s: string) =>
      s === 'active' ? 0 : s === 'pending' ? 1 : 2
    const byStatus = rank(a.status) - rank(b.status)
    if (byStatus !== 0) return byStatus
    return a.batch.course.title.localeCompare(b.batch.course.title)
  })

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      <WorkspaceHero
        user={user}
        showPortalMeta={false}
        description="Your enrollments, dues, and payment history — each batch stays separate."
        aside={
          <div className="shrink-0 rounded-xl bg-background/80 px-3 py-2 text-right">
            <p className="font-heading text-base font-semibold tabular-nums text-foreground sm:text-lg">
              {clock}
            </p>
            <p className="max-w-28 text-xs leading-tight text-muted-foreground">
              {formatDhakaToday()}
            </p>
          </div>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {openDues.length > 0 ? (
              <Button
                className="min-h-11"
                render={<Link href="/dashboard/dues" />}
              >
                <WalletIcon />
                View dues
              </Button>
            ) : (
              <Button
                className="min-h-11"
                render={<Link href="/dashboard/enroll" />}
              >
                <CompassIcon />
                Browse courses
              </Button>
            )}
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

      <DashboardMetrics
        metrics={[
          {
            key: 'courses',
            label: 'Active',
            value: activeCount,
            hint: activeCount === 1 ? 'Active enrollment' : 'Active enrollments',
            tone: 'brand',
            href: '/dashboard/courses',
          },
          {
            key: 'pending-enrollments',
            label: 'Pending',
            value: pendingEnrollmentsCount,
            hint:
              pendingEnrollmentsCount === 0
                ? 'None pending'
                : 'Awaiting payment',
            tone: pendingEnrollmentsCount > 0 ? 'warm' : 'calm',
            href: '/dashboard/courses',
          },
          {
            key: 'dues',
            label: 'Open dues',
            value: openDues.length,
            hint: openDues.length === 0 ? 'All settled' : 'Due now',
            tone: openDues.length > 0 ? 'warm' : 'calm',
            href: '/dashboard/dues',
          },
          {
            key: 'pending-payments',
            label: 'Verifying',
            value: pendingCount,
            hint: pendingCount === 0 ? 'None waiting' : 'Pending review',
            tone: pendingCount > 0 ? 'wash' : 'deep',
            href: '/dashboard/payments',
          },
        ]}
      />

      <DuesStrip periods={periods} onPay={setPayingPeriod} />

      <section className="space-y-3 sm:space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              Your enrollments
            </h2>
            <p className="text-sm text-muted-foreground">
              Each batch tracks its own fees and status.
            </p>
          </div>
          <Button
            variant="ghost"
            className="min-h-11"
            render={<Link href="/dashboard/courses" />}
          >
            View all
          </Button>
        </div>
        <CourseShelf
          enrollments={sortedEnrollments}
          periodFor={currentPeriodFor}
          onPay={setPayingPeriod}
        />
      </section>

      {payingPeriod ? (
        <PaymentModal
          isOpen
          onClose={() => setPayingPeriod(null)}
          billingPeriodId={payingPeriod.id}
          periodLabel={`${payingPeriod.enrollment.batch.course.title} · ${payingPeriod.enrollment.batch.name} · ${formatDate(payingPeriod.periodMonth, 'month')}`}
          outstanding={payingPeriod.outstanding}
          onSubmitted={() => {
            setPayingPeriod(null)
            void reload()
          }}
        />
      ) : null}
    </div>
  )
}
