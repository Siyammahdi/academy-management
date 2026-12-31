'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { AdminPageHeader } from '@/components/admin/admin-page-header'
import { AssignTeachersPanel } from '@/components/admin/assign-teachers-panel'
import {
  BatchFormModal,
  batchToFormState,
  emptyBatchFormState,
} from '@/components/admin/batch-form'
import { BatchCard } from '@/components/batches/batch-card'
import { FilterDropdown } from '@/components/ui/filter-dropdown'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError } from '@/lib/api'
import {
  changeBatchStatus,
  getBatch,
  listBatches,
  listCourses,
  type Batch,
  type BatchStatus,
  type BatchWithSeats,
  type Course,
} from '@/lib/api-client'
import { deriveBatchStatus } from '@/lib/batch-status'
import { apiErrorMessage } from '@/lib/error-message'

const STATUS_OPTIONS: BatchStatus[] = [
  'upcoming',
  'enrolling',
  'running',
  'completed',
]

const STATUS_LABELS: Record<BatchStatus, string> = {
  upcoming: 'Upcoming',
  enrolling: 'Enrolling',
  running: 'Running',
  completed: 'Completed',
}

function TeachersModal({
  batch,
  onClose,
  onChanged,
}: {
  batch: BatchWithSeats
  onClose: () => void
  onChanged: (batch: BatchWithSeats) => void
}) {
  return (
    <Modal isOpen onClose={onClose} title={`Teachers · ${batch.name}`}>
      <AssignTeachersPanel
        batchId={batch.id}
        teachers={batch.teachers}
        onChanged={async () => {
          onChanged(await getBatch(batch.id))
        }}
      />
    </Modal>
  )
}

async function fetchBatches(
  status: BatchStatus | '',
  courseId?: string,
): Promise<BatchWithSeats[]> {
  const list = await listBatches({
    status: status || undefined,
    courseId: courseId || undefined,
    limit: 100,
  })
  return Promise.all(list.data.map((batch) => getBatch(batch.id)))
}

function AdminBatchesPageContent() {
  const searchParams = useSearchParams()
  const courseIdFromUrl = searchParams.get('courseId') ?? ''

  const [batches, setBatches] = useState<BatchWithSeats[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [statusFilter, setStatusFilter] = useState<BatchStatus | ''>('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null)
  const [completeTarget, setCompleteTarget] = useState<BatchWithSeats | null>(null)
  const [completeError, setCompleteError] = useState<string | null>(null)
  const [isCompleting, setIsCompleting] = useState(false)
  const [teachersTarget, setTeachersTarget] = useState<BatchWithSeats | null>(
    null,
  )

  const courseById = useMemo(
    () => new Map(courses.map((c) => [c.id, c])),
    [courses],
  )

  const courseFilterTitle = courseIdFromUrl
    ? (courseById.get(courseIdFromUrl)?.title ?? null)
    : null

  async function reload(): Promise<void> {
    try {
      setBatches(await fetchBatches(statusFilter, courseIdFromUrl || undefined))
      setError(null)
    } catch {
      setError('Batches could not be loaded. Try again.')
    }
  }

  useEffect(() => {
    listCourses(1, 100)
      .then((result) => setCourses(result.data))
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchBatches(statusFilter, courseIdFromUrl || undefined)
      .then((data) => {
        if (!cancelled) {
          setBatches(data)
          setError(null)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Batches could not be loaded. Try again.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [statusFilter, courseIdFromUrl])

  const filtered = useMemo(() => {
    if (!batches) return []
    const q = query.trim().toLowerCase()
    if (!q) return batches
    return batches.filter((batch) => {
      const courseTitle = courseById.get(batch.courseId)?.title ?? ''
      return (
        batch.name.toLowerCase().includes(q) ||
        courseTitle.toLowerCase().includes(q)
      )
    })
  }, [batches, query, courseById])

  function handleSaved(mode: 'create' | 'edit'): void {
    setIsCreateOpen(false)
    setEditingBatch(null)
    toast.success(mode === 'create' ? 'Batch created' : 'Batch saved')
    void reload()
  }

  async function handleConfirmCompleted(): Promise<void> {
    if (!completeTarget) return
    setCompleteError(null)
    setIsCompleting(true)
    try {
      await changeBatchStatus(completeTarget.id, 'completed')
      setCompleteTarget(null)
      toast.success('Batch marked completed')
      await reload()
    } catch (err) {
      setCompleteError(
        err instanceof ApiError
          ? apiErrorMessage(err.body, 'Could not mark batch completed.')
          : 'Could not mark batch completed.',
      )
    } finally {
      setIsCompleting(false)
    }
  }

  const defaultCourseId = courseIdFromUrl || courses[0]?.id || ''

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <AdminPageHeader
        eyebrow="Academy"
        title="Batches"
        description="Upcoming, Enrolling, and Running follow each batch's dates automatically. Only Completed is confirmed manually."
        actions={
          <div className="flex gap-2">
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
            <Button className="min-h-11" onClick={() => setIsCreateOpen(true)}>
              <PlusIcon />
              New batch
            </Button>
          </div>
        }
      />

      {courseIdFromUrl ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary-wash px-4 py-3 text-sm">
          <span className="text-muted-foreground">Filtered by course:</span>
          <span className="font-medium text-primary-strong">
            {courseFilterTitle ?? 'Selected course'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="min-h-11"
            render={<Link href="/admin/batches" />}
          >
            Clear
          </Button>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by batch name or course"
            className="min-h-11 pl-9"
            aria-label="Search batches"
          />
        </div>
        <FilterDropdown
          label="Status"
          value={statusFilter || 'all'}
          options={[
            { value: 'all', label: 'All' },
            ...STATUS_OPTIONS.map((s) => ({
              value: s,
              label: STATUS_LABELS[s],
            })),
          ]}
          onChange={(value) =>
            setStatusFilter(value === 'all' ? '' : (value as BatchStatus))
          }
          className="sm:w-48"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-status-overdue-bg px-4 py-3 text-sm text-status-overdue"
        >
          {error}
        </div>
      ) : null}

      {!batches && !error ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : null}

      {batches && filtered.length === 0 ? (
        <div className="rounded-xl bg-primary-wash px-5 py-14 text-center">
          <p className="font-heading text-base font-semibold text-foreground">
            {batches.length === 0 ? 'No batches yet' : 'No matches'}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {batches.length === 0
              ? 'Create a batch under a course to set start date, capacity, and teachers.'
              : 'Try a different search or status filter.'}
          </p>
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((batch) => {
            const course = courseById.get(batch.courseId)
            const teacherCount = batch.teachers.length
            const derivedStatus = deriveBatchStatus(batch)

            return (
              <BatchCard
                key={batch.id}
                courseId={batch.courseId}
                name={batch.name}
                status={derivedStatus}
                capacity={batch.capacity}
                courseStartDate={batch.courseStartDate}
                seatsRemaining={batch.seatsRemaining}
                course={{
                  title: course?.title ?? 'Course',
                  hasThumbnail: course?.hasThumbnail,
                  updatedAt: course?.updatedAt,
                }}
                workspaceHref={`/admin/batches/${batch.id}`}
                facts={[
                  `${teacherCount} teacher${teacherCount === 1 ? '' : 's'}`,
                ]}
                secondaryActions={[
                  {
                    label: 'Roster',
                    href: `/admin/batches/${batch.id}/roster`,
                  },
                  {
                    label: 'Teachers',
                    onClick: () => setTeachersTarget(batch),
                  },
                ]}
                menuActions={[
                  {
                    label: 'Edit batch',
                    onClick: () => setEditingBatch(batch),
                  },
                  ...(derivedStatus !== 'completed'
                    ? [
                        {
                          label: 'Mark completed',
                          onClick: () => {
                            setCompleteTarget(batch)
                            setCompleteError(null)
                          },
                        },
                      ]
                    : []),
                ]}
              />
            )
          })}
        </div>
      ) : null}

      {isCreateOpen ? (
        <BatchFormModal
          title="New batch"
          mode="create"
          initial={emptyBatchFormState(defaultCourseId)}
          courses={courses}
          onClose={() => setIsCreateOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}

      {editingBatch ? (
        <BatchFormModal
          title="Edit batch"
          mode="edit"
          batchId={editingBatch.id}
          initial={batchToFormState(editingBatch)}
          courses={courses}
          onClose={() => setEditingBatch(null)}
          onSaved={handleSaved}
        />
      ) : null}

      <Modal
        isOpen={completeTarget !== null}
        onClose={() => setCompleteTarget(null)}
        title={`Mark completed · ${completeTarget?.name ?? ''}`}
        footer={
          <>
            <Button
              variant="secondary"
              className="min-h-11"
              onClick={() => setCompleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              className="min-h-11"
              onClick={() => {
                void handleConfirmCompleted()
              }}
              loading={isCompleting}
            >
              {isCompleting ? 'Saving…' : 'Confirm completed'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted-foreground">
          Marking this batch as <strong>Completed</strong> stops generating
          future monthly dues for its students. Existing unpaid periods remain
          owed. Upcoming, Enrolling, and Running cannot be set manually because
          they follow the batch dates automatically.
        </p>
        {completeError ? (
          <p className="mt-3 text-sm text-status-overdue" role="alert">
            {completeError}
          </p>
        ) : null}
      </Modal>

      {teachersTarget ? (
        <TeachersModal
          batch={teachersTarget}
          onClose={() => setTeachersTarget(null)}
          onChanged={(updated) => {
            setTeachersTarget(updated)
            setBatches(
              (prev) =>
                prev?.map((b) => (b.id === updated.id ? updated : b)) ?? null,
            )
          }}
        />
      ) : null}
    </div>
  )
}

export default function AdminBatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-w-0 flex-col gap-6">
          <Skeleton className="h-20 w-full max-w-xl rounded-xl" />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-xl" />
            ))}
          </div>
        </div>
      }
    >
      <AdminBatchesPageContent />
    </Suspense>
  )
}
