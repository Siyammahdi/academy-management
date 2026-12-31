'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { StatusBadge } from '@/components/money/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/api'
import { apiErrorMessage } from '@/lib/error-message'
import { formatDateTime } from '@/lib/format'
import {
  getAcademySettings,
  getJobsStatus,
  triggerBillingGeneration,
  triggerGatewayExpiry,
  triggerPenaltySweep,
  updateAcademySettings,
  type AcademySettings,
  type JobStatusItem,
} from '@/lib/api-client'

type JobKey = 'penalty' | 'billing' | 'expiry'

const JOB_META: Record<
  JobKey,
  {
    title: string
    schedule: (penaltyDay: number) => string
    description: string
    confirm: string
    run: () => Promise<{ jobId: string }>
  }
> = {
  billing: {
    title: 'Monthly dues generation',
    schedule: () => '1st of each month, 01:00 Asia/Dhaka',
    description: 'Creates the monthly due period for active enrollments.',
    confirm: 'Run monthly dues generation now?',
    run: triggerBillingGeneration,
  },
  penalty: {
    title: 'Late fee check',
    schedule: (penaltyDay) =>
      `Day ${penaltyDay} of each month, 00:00 Asia/Dhaka`,
    description:
      'Applies the one-time re-enrollment fee to unpaid periods past the due window (skipping pending payments).',
    confirm: 'Run the late fee check now?',
    run: triggerPenaltySweep,
  },
  expiry: {
    title: 'Expired online checkouts',
    schedule: () => 'Every 15 minutes',
    description: 'Marks incomplete online payment sessions expired after 60 minutes.',
    confirm: 'Expire stale online checkouts now?',
    run: triggerGatewayExpiry,
  },
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AcademySettings | null>(null)
  const [startDay, setStartDay] = useState('1')
  const [endDay, setEndDay] = useState('5')
  const [saving, setSaving] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const [jobs, setJobs] = useState<JobStatusItem[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busyJob, setBusyJob] = useState<JobKey | null>(null)

  async function load(): Promise<void> {
    try {
      const [s, j] = await Promise.all([
        getAcademySettings(),
        getJobsStatus().catch(() => ({ jobs: [] })),
      ])
      setSettings(s)
      setStartDay(String(s.defaultDueDayStart))
      setEndDay(String(s.defaultDueDayEnd))
      setJobs(j.jobs)
      setLoadError(null)
    } catch {
      setLoadError('Settings could not be loaded. Try again.')
    }
  }

  useEffect(() => {
    let cancelled = false
    Promise.all([
      getAcademySettings(),
      getJobsStatus().catch(() => ({ jobs: [] })),
    ])
      .then(([s, j]) => {
        if (cancelled) return
        setSettings(s)
        setStartDay(String(s.defaultDueDayStart))
        setEndDay(String(s.defaultDueDayEnd))
        setJobs(j.jobs)
        setLoadError(null)
      })
      .catch(() => {
        if (!cancelled) setLoadError('Settings could not be loaded. Try again.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const parsedStart = Number.parseInt(startDay, 10)
  const parsedEnd = Number.parseInt(endDay, 10)
  const derivedPenaltyDay =
    Number.isFinite(parsedEnd) && parsedEnd >= 1 && parsedEnd <= 28
      ? parsedEnd + 1
      : null

  async function handleSaveSettings(): Promise<void> {
    setSettingsError(null)
    if (
      !Number.isFinite(parsedStart) ||
      !Number.isFinite(parsedEnd) ||
      parsedStart < 1 ||
      parsedEnd > 28 ||
      parsedStart > parsedEnd
    ) {
      setSettingsError(
        'Enter valid days between 1 and 28, with start day less than or equal to end day.',
      )
      return
    }
    setSaving(true)
    try {
      const updated = await updateAcademySettings({
        defaultDueDayStart: parsedStart,
        defaultDueDayEnd: parsedEnd,
      })
      setSettings(updated)
      setStartDay(String(updated.defaultDueDayStart))
      setEndDay(String(updated.defaultDueDayEnd))
      toast.success('Due window saved')
      const j = await getJobsStatus().catch(() => ({ jobs }))
      setJobs(j.jobs)
    } catch (err) {
      setSettingsError(
        err instanceof ApiError
          ? apiErrorMessage(err.body, 'Could not save settings.')
          : 'Could not save settings.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function onTrigger(key: JobKey): Promise<void> {
    const meta = JOB_META[key]
    if (!window.confirm(meta.confirm)) return
    setBusyJob(key)
    try {
      await meta.run()
      toast.success(`${meta.title} queued`)
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? apiErrorMessage(err.body, 'Action could not be queued.')
          : 'Action could not be queued.',
      )
    } finally {
      setBusyJob(null)
    }
  }

  const penaltyDay = settings?.penaltyDay ?? derivedPenaltyDay ?? 6

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <AdminPageHeader
        eyebrow="Operations"
        title="Settings"
        description="Configure the default monthly due window and monitor automated billing schedules (Asia/Dhaka)."
      />

      {loadError ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {loadError}
        </div>
      ) : null}

      <section className="rounded-xl bg-muted/50 p-5 sm:p-6">
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Default monthly due window
          </h2>
          <p className="text-sm text-muted-foreground">
            Copied into every new batch. Late fee check runs automatically the
            day after the due window ends (00:00 Asia/Dhaka).
          </p>
        </div>

        {!settings && !loadError ? (
          <Skeleton className="mt-4 h-24 w-full max-w-lg rounded-xl" />
        ) : (
          <div className="mt-5 space-y-4">
            <div className="grid max-w-md grid-cols-2 gap-4">
              <Input
                label="Due window starts (day)"
                type="number"
                min={1}
                max={28}
                value={startDay}
                onChange={(e) => setStartDay(e.target.value)}
              />
              <Input
                label="Due window ends (day)"
                type="number"
                min={1}
                max={28}
                value={endDay}
                onChange={(e) => setEndDay(e.target.value)}
              />
            </div>

            <div className="max-w-md rounded-xl bg-primary-wash px-4 py-3 text-sm text-primary-strong">
              Derived late fee day:{' '}
              <strong>
                {derivedPenaltyDay
                  ? `Day ${derivedPenaltyDay} of each month at 00:00 Asia/Dhaka`
                  : '—'}
              </strong>
            </div>

            {settingsError ? (
              <p className="text-sm text-status-overdue" role="alert">
                {settingsError}
              </p>
            ) : null}

            <Button
              className="min-h-11"
              loading={saving}
              onClick={() => {
                void handleSaveSettings()
              }}
            >
              {saving ? 'Saving…' : 'Save settings'}
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div className="space-y-1">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            Automated schedule &amp; emergency actions
          </h2>
          <p className="text-sm text-muted-foreground">
            These tasks run automatically in the background worker. Only run
            them manually to recover from an issue.
          </p>
        </div>

        <ul className="grid min-w-0 gap-3 lg:grid-cols-3">
          {(['billing', 'penalty', 'expiry'] as const).map((key) => {
            const meta = JOB_META[key]
            const status = jobs.find((j) => j.key === key)
            return (
              <li
                key={key}
                className="flex flex-col rounded-xl bg-muted/50 p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    {meta.title}
                  </h3>
                  {status?.lastStatus === 'completed' ? (
                    <StatusBadge tone="paid" label="OK" />
                  ) : status?.lastStatus === 'failed' ? (
                    <StatusBadge tone="overdue" label="Failed" />
                  ) : (
                    <StatusBadge tone="neutral" label="Pending" />
                  )}
                </div>

                <p className="mt-1 text-xs font-medium text-primary-strong">
                  {meta.schedule(penaltyDay)}
                </p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {meta.description}
                </p>

                <dl className="mt-4 space-y-1.5 border-t border-border/60 pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Last run</dt>
                    <dd className="tabular-nums text-foreground">
                      {status?.lastRunAt
                        ? formatDateTime(status.lastRunAt)
                        : 'Not run yet'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Next run</dt>
                    <dd className="tabular-nums text-foreground">
                      {status?.nextRunAt
                        ? formatDateTime(status.nextRunAt)
                        : 'Worker starting'}
                    </dd>
                  </div>
                </dl>

                <Button
                  className="mt-4 min-h-11 w-full"
                  variant="secondary"
                  disabled={busyJob === key}
                  onClick={() => {
                    void onTrigger(key)
                  }}
                >
                  {busyJob === key ? 'Starting…' : 'Run manually'}
                </Button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
