'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  CheckCircle2Icon,
  PencilIcon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { AdminBatchHero } from '@/components/admin/admin-batch-hero'
import { AssignTeachersPanel } from '@/components/admin/assign-teachers-panel'
import {
  BatchFormModal,
  batchToFormState,
} from '@/components/admin/batch-form'
import { AmountCell } from '@/components/money/amount-cell'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/api'
import {
  changeBatchStatus,
  getBatch,
  getCourse,
  type BatchWithSeats,
  type Course,
} from '@/lib/api-client'
import {
  batchEntryFee,
  buildBatchTimingSummary,
  deriveBatchStatus,
} from '@/lib/batch-status'
import { apiErrorMessage } from '@/lib/error-message'
import {
  formatDateTime,
  formatDhakaDateInput,
  formatDhakaDateTimeInput,
} from '@/lib/format'

export default function AdminBatchOverviewPage() {
  const params = useParams<{ id: string }>()
  const batchId = params.id

  const [batch, setBatch] = useState<BatchWithSeats | null>(null)
  const [course, setCourse] = useState<Course | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [completeError, setCompleteError] = useState<string | null>(null)
  const [completeSaving, setCompleteSaving] = useState(false)
  const [teachersOpen, setTeachersOpen] = useState(false)

  async function load(): Promise<void> {
    setBusy(true)
    try {
      const loaded = await getBatch(batchId)
      const loadedCourse = await getCourse(loaded.courseId)
      setBatch(loaded)
      setCourse(loadedCourse)
      setError(null)
    } catch {
      setError('This batch could not be loaded.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    getBatch(batchId)
      .then(async (loaded) => {
        if (cancelled) return
        setBatch(loaded)
        const loadedCourse = await getCourse(loaded.courseId)
        if (!cancelled) {
          setCourse(loadedCourse)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) setError('This batch could not be loaded.')
      })
    return () => {
      cancelled = true
    }
  }, [batchId])

  async function handleConfirmCompleted(): Promise<void> {
    setCompleteError(null)
    setCompleteSaving(true)
    try {
      await changeBatchStatus(batchId, 'completed')
      setCompleteOpen(false)
      toast.success('Batch marked completed')
      await load()
    } catch (err) {
      setCompleteError(
        err instanceof ApiError
          ? apiErrorMessage(err.body, 'Could not mark batch completed.')
          : 'Could not mark batch completed.',
      )
    } finally {
      setCompleteSaving(false)
    }
  }

  const derivedBatch = batch
    ? { ...batch, status: deriveBatchStatus(batch) }
    : null

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <AdminBatchHero
        batch={derivedBatch}
        course={course}
        error={error}
        busy={busy}
        onRefresh={() => {
          void load()
        }}
        actions={
          derivedBatch ? (
            <>
              <Button
                variant="secondary"
                className="min-h-11 bg-primary-foreground text-primary-strong hover:bg-primary-foreground/90"
                onClick={() => setEditOpen(true)}
              >
                <PencilIcon />
                Edit
              </Button>
              {derivedBatch.status !== 'completed' ? (
                <Button
                  variant="outline"
                  className="min-h-11 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                  onClick={() => {
                    setCompleteError(null)
                    setCompleteOpen(true)
                  }}
                >
                  <CheckCircle2Icon />
                  Mark completed
                </Button>
              ) : null}
              <Button
                variant="outline"
                className="min-h-11 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10"
                onClick={() => setTeachersOpen(true)}
              >
                <UsersIcon />
                Teachers
              </Button>
            </>
          ) : null
        }
      />

      {derivedBatch ? (
        <>
          <div className="rounded-xl bg-primary-wash px-4 py-3 text-sm font-medium text-primary-strong">
            {buildBatchTimingSummary({
              enrollmentOpensAt: formatDhakaDateTimeInput(
                derivedBatch.enrollmentOpensAt,
              ),
              enrollmentClosesAt: formatDhakaDateTimeInput(
                derivedBatch.enrollmentClosesAt,
              ),
              courseStartDate: formatDhakaDateInput(
                derivedBatch.courseStartDate,
              ),
              dueDayStart: derivedBatch.dueDayStart,
              dueDayEnd: derivedBatch.dueDayEnd,
              capacity: derivedBatch.capacity,
            })}
          </div>

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-muted/60 p-4">
              <p className="text-xs text-muted-foreground">Entry fee</p>
              <div className="mt-2">
                <AmountCell amount={batchEntryFee(derivedBatch)} />
              </div>
              {derivedBatch.entryDiscountPercent > 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Base <AmountCell amount={derivedBatch.enrollmentFee} className="inline" /> ·{' '}
                  {derivedBatch.entryDiscountPercent}% off
                </p>
              ) : null}
            </div>
            <div className="rounded-xl bg-muted/60 p-4">
              <p className="text-xs text-muted-foreground">Monthly fee</p>
              <div className="mt-2">
                <AmountCell amount={derivedBatch.monthlyFee} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Due days {derivedBatch.dueDayStart}–{derivedBatch.dueDayEnd} monthly
              </p>
            </div>
            <div className="rounded-xl bg-muted/60 p-4">
              <p className="text-xs text-muted-foreground">
                Enrollment opens (Dhaka)
              </p>
              <p className="mt-2 text-sm font-medium tabular-nums text-foreground">
                {formatDateTime(derivedBatch.enrollmentOpensAt)}
              </p>
            </div>
            <div className="rounded-xl bg-muted/60 p-4">
              <p className="text-xs text-muted-foreground">
                Enrollment closes (Dhaka)
              </p>
              <p className="mt-2 text-sm font-medium tabular-nums text-foreground">
                {formatDateTime(derivedBatch.enrollmentClosesAt)}
              </p>
            </div>
          </section>

          <section className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-xl bg-muted/50 p-5">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Teachers
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Teachers who can verify manual payments for this batch.
              </p>
              {derivedBatch.teachers.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  No teachers assigned yet.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2">
                  {derivedBatch.teachers.map((m) => (
                    <li
                      key={m.userId}
                      className="rounded-lg bg-background/80 px-3 py-2 text-sm text-foreground"
                    >
                      {m.fullName ? `${m.fullName} · ${m.email}` : m.email}
                    </li>
                  ))}
                </ul>
              )}
              <Button
                className="mt-4 min-h-11"
                variant="secondary"
                onClick={() => setTeachersOpen(true)}
              >
                <UserPlusIcon />
                Manage teachers
              </Button>
            </div>

            <div className="rounded-xl bg-muted/50 p-5">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Actions
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage students or review payments for this batch.
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Button
                  className="min-h-11"
                  render={<Link href={`/admin/batches/${batchId}/roster`} />}
                >
                  Open roster
                </Button>
                <Button
                  variant="outline"
                  className="min-h-11"
                  render={<Link href="/admin/payments" />}
                >
                  Verify payments
                </Button>
                {course ? (
                  <Button
                    variant="ghost"
                    className="min-h-11"
                    render={
                      <Link href={`/admin/batches?courseId=${course.id}`} />
                    }
                  >
                    Sibling batches
                  </Button>
                ) : null}
              </div>
            </div>
          </section>
        </>
      ) : !error ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : null}

      {editOpen && derivedBatch && course ? (
        <BatchFormModal
          title="Edit batch"
          mode="edit"
          batchId={batchId}
          initial={batchToFormState(derivedBatch)}
          courses={[course]}
          onClose={() => setEditOpen(false)}
          onSaved={() => {
            setEditOpen(false)
            toast.success('Batch saved')
            void load()
          }}
        />
      ) : null}

      <Modal
        isOpen={completeOpen}
        onClose={() => setCompleteOpen(false)}
        title="Mark batch completed"
        footer={
          <>
            <Button
              variant="secondary"
              className="min-h-11"
              onClick={() => setCompleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="min-h-11"
              loading={completeSaving}
              onClick={() => {
                void handleConfirmCompleted()
              }}
            >
              {completeSaving ? 'Saving…' : 'Confirm completed'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted-foreground">
          Marking this batch as <strong>Completed</strong> stops generating
          future monthly dues. Existing unpaid periods remain owed. Upcoming,
          Enrolling, and Running derive automatically from batch dates.
        </p>
        {completeError ? (
          <p className="mt-3 text-sm text-status-overdue" role="alert">
            {completeError}
          </p>
        ) : null}
      </Modal>

      <Modal
        isOpen={teachersOpen}
        onClose={() => setTeachersOpen(false)}
        title={`Teachers · ${derivedBatch?.name ?? ''}`}
      >
        {derivedBatch ? (
          <AssignTeachersPanel
            batchId={batchId}
            teachers={derivedBatch.teachers}
            onChanged={async () => {
              await load()
            }}
          />
        ) : null}
      </Modal>
    </div>
  )
}
