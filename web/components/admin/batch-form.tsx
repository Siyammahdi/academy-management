'use client'

import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'

import { AmountCell } from '@/components/money/amount-cell'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { DateTimePicker } from '@/components/ui/datetime-picker'
import { FilterDropdown } from '@/components/ui/filter-dropdown'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { ApiError } from '@/lib/api'
import {
  assignTeacher,
  createBatch,
  getAcademySettings,
  listUsers,
  updateBatch,
  type Batch,
  type Course,
  type CreateBatchInput,
  type UpdateBatchInput,
  type UserSummary,
} from '@/lib/api-client'
import {
  buildBatchTimingSummary,
  validateBatchTiming,
} from '@/lib/batch-status'
import { apiErrorMessage } from '@/lib/error-message'
import {
  addDaysToDateInput,
  dhakaDateInputToIso,
  dhakaDateTimeInputToIso,
  formatDhakaDateInput,
  formatDhakaDateTimeInput,
  todayDhakaDateInput,
} from '@/lib/format'

const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/

export interface BatchFormState {
  courseId: string
  name: string
  capacity: string
  teacherId: string
  courseStartDate: string
  enrollmentOpensAt: string
  enrollmentClosesAt: string
  enrollmentFee: string
  monthlyFee: string
  entryDiscountPercent: string
  dueDayStart: string
  dueDayEnd: string
}

export function batchToFormState(batch: Batch): BatchFormState {
  return {
    courseId: batch.courseId,
    name: batch.name,
    capacity: String(batch.capacity),
    teacherId: '',
    courseStartDate: formatDhakaDateInput(batch.courseStartDate),
    enrollmentOpensAt: formatDhakaDateTimeInput(batch.enrollmentOpensAt),
    enrollmentClosesAt: formatDhakaDateTimeInput(batch.enrollmentClosesAt),
    enrollmentFee: batch.enrollmentFee,
    monthlyFee: batch.monthlyFee,
    entryDiscountPercent: String(batch.entryDiscountPercent),
    dueDayStart: String(batch.dueDayStart),
    dueDayEnd: String(batch.dueDayEnd),
  }
}

export function emptyBatchFormState(defaultCourseId: string): BatchFormState {
  const today = todayDhakaDateInput()
  const defaultStart = addDaysToDateInput(today, 14)
  const defaultCloseDate = addDaysToDateInput(defaultStart, -1)
  return {
    courseId: defaultCourseId,
    name: '',
    capacity: '30',
    teacherId: '',
    courseStartDate: defaultStart,
    enrollmentOpensAt: `${today}T00:00`,
    enrollmentClosesAt: `${defaultCloseDate}T23:59`,
    enrollmentFee: '',
    monthlyFee: '',
    entryDiscountPercent: '0',
    dueDayStart: '1',
    dueDayEnd: '5',
  }
}

export interface BatchFormProps {
  mode: 'create' | 'edit'
  batchId?: string
  initial: BatchFormState
  courses: Course[]
  onCancel: () => void
  onSaved: (mode: 'create' | 'edit') => void
  /** When set, footer buttons are omitted so an outer Modal footer can target the form id. */
  formId?: string
  onStateChange?: (state: { isSubmitting: boolean; hasErrors: boolean }) => void
}

export function BatchForm({
  mode,
  batchId,
  initial,
  courses,
  onCancel,
  onSaved,
  formId,
  onStateChange,
}: BatchFormProps) {
  const [form, setForm] = useState<BatchFormState>(initial)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [closeTouched, setCloseTouched] = useState(mode === 'edit')
  const [teachers, setTeachers] = useState<UserSummary[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (mode === 'create') {
      getAcademySettings()
        .then((settings) => {
          if (cancelled) return
          setForm((prev) => ({
            ...prev,
            dueDayStart: String(settings.defaultDueDayStart),
            dueDayEnd: String(settings.defaultDueDayEnd),
          }))
        })
        .catch(() => undefined)
      listUsers('teacher')
        .then((list) => {
          if (!cancelled) setTeachers(list)
        })
        .catch(() => undefined)
    }
    return () => {
      cancelled = true
    }
  }, [mode])

  const selectedCourse = courses.find((c) => c.id === form.courseId)

  const effectiveEnrollmentFee =
    form.enrollmentFee.trim() || selectedCourse?.enrollmentFee || '0.00'
  const effectiveMonthlyFee =
    form.monthlyFee.trim() || selectedCourse?.monthlyFee || '0.00'

  const dueStartNum = Number.parseInt(form.dueDayStart, 10)
  const dueEndNum = Number.parseInt(form.dueDayEnd, 10)
  const capacityNum = Number.parseInt(form.capacity, 10)

  const timingSummary = useMemo(
    () =>
      buildBatchTimingSummary({
        enrollmentOpensAt: form.enrollmentOpensAt,
        enrollmentClosesAt: form.enrollmentClosesAt,
        courseStartDate: form.courseStartDate,
        dueDayStart: dueStartNum,
        dueDayEnd: dueEndNum,
        capacity: capacityNum,
      }),
    [
      form.enrollmentOpensAt,
      form.enrollmentClosesAt,
      form.courseStartDate,
      dueStartNum,
      dueEndNum,
      capacityNum,
    ],
  )

  const validation = useMemo(
    () =>
      validateBatchTiming({
        enrollmentOpensAt: form.enrollmentOpensAt,
        enrollmentClosesAt: form.enrollmentClosesAt,
        courseStartDate: form.courseStartDate,
        dueDayStart: dueStartNum,
        dueDayEnd: dueEndNum,
      }),
    [
      form.enrollmentOpensAt,
      form.enrollmentClosesAt,
      form.courseStartDate,
      dueStartNum,
      dueEndNum,
    ],
  )

  useEffect(() => {
    onStateChange?.({
      isSubmitting,
      hasErrors: validation.errors.length > 0,
    })
  }, [isSubmitting, validation.errors.length, onStateChange])

  function handleStartDateChange(nextStart: string): void {
    setForm((prev) => {
      const next = { ...prev, courseStartDate: nextStart }
      if (!closeTouched && nextStart) {
        const dayBefore = addDaysToDateInput(nextStart, -1)
        next.enrollmentClosesAt = `${dayBefore}T23:59`
      }
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setError(null)

    if (mode === 'create' && !form.courseId) {
      setError('Choose a course.')
      return
    }
    if (!form.name.trim()) {
      setError('Enter a batch name.')
      return
    }
    if (!form.courseStartDate || !form.enrollmentOpensAt || !form.enrollmentClosesAt) {
      setError('Set the class start date and enrollment window.')
      return
    }
    if (validation.errors.length > 0) {
      setError(validation.errors[0]!)
      return
    }
    if (form.enrollmentFee.trim() && !DECIMAL_PATTERN.test(form.enrollmentFee.trim())) {
      setError('Enter enrollment fee as a valid amount like 1000.00.')
      return
    }
    if (form.monthlyFee.trim() && !DECIMAL_PATTERN.test(form.monthlyFee.trim())) {
      setError('Enter monthly fee as a valid amount like 500.00.')
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'create') {
        const input: CreateBatchInput = {
          courseId: form.courseId,
          name: form.name.trim(),
          capacity: Number.parseInt(form.capacity, 10),
          entryDiscountPercent: Number.parseInt(form.entryDiscountPercent, 10) || 0,
          courseStartDate: dhakaDateInputToIso(form.courseStartDate),
          enrollmentOpensAt: dhakaDateTimeInputToIso(form.enrollmentOpensAt),
          enrollmentClosesAt: dhakaDateTimeInputToIso(form.enrollmentClosesAt),
          dueDayStart: dueStartNum,
          dueDayEnd: dueEndNum,
          ...(form.enrollmentFee.trim()
            ? { enrollmentFee: form.enrollmentFee.trim() }
            : {}),
          ...(form.monthlyFee.trim()
            ? { monthlyFee: form.monthlyFee.trim() }
            : {}),
        }
        const created = await createBatch(input)
        if (form.teacherId) {
          await assignTeacher(created.id, form.teacherId).catch(() => undefined)
        }
        onSaved('create')
      } else {
        const input: UpdateBatchInput = {
          name: form.name.trim(),
          capacity: Number.parseInt(form.capacity, 10),
          entryDiscountPercent: Number.parseInt(form.entryDiscountPercent, 10) || 0,
          courseStartDate: dhakaDateInputToIso(form.courseStartDate),
          enrollmentOpensAt: dhakaDateTimeInputToIso(form.enrollmentOpensAt),
          enrollmentClosesAt: dhakaDateTimeInputToIso(form.enrollmentClosesAt),
          dueDayStart: dueStartNum,
          dueDayEnd: dueEndNum,
          ...(form.enrollmentFee.trim()
            ? { enrollmentFee: form.enrollmentFee.trim() }
            : {}),
          ...(form.monthlyFee.trim()
            ? { monthlyFee: form.monthlyFee.trim() }
            : {}),
        }
        await updateBatch(batchId ?? '', input)
        onSaved('edit')
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? apiErrorMessage(err.body, 'This batch could not be saved.')
          : 'This batch could not be saved.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      id={formId}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      noValidate
    >
      {timingSummary ? (
        <div className="rounded-xl bg-primary-wash px-4 py-3 text-sm font-medium text-primary-strong">
          {timingSummary}
        </div>
      ) : null}

      {validation.warnings.length > 0 ? (
        <div className="rounded-xl bg-status-pending-bg px-4 py-2.5 text-xs text-status-pending">
          {validation.warnings.join(' ')}
        </div>
      ) : null}

      {mode === 'create' ? (
        <FilterDropdown
          label="Course"
          value={form.courseId || '__none__'}
          placeholder="Select a course"
          options={[
            { value: '__none__', label: 'Select a course' },
            ...courses.map((c) => ({ value: c.id, label: c.title })),
          ]}
          onChange={(value) =>
            setForm((p) => ({
              ...p,
              courseId: value === '__none__' ? '' : value,
            }))
          }
          contentClassName="min-w-72"
        />
      ) : null}

      <Input
        label="Batch name"
        required
        placeholder="e.g. Batch 1"
        value={form.name}
        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DatePicker
          label="Class start date (Asia/Dhaka)"
          required
          value={form.courseStartDate}
          onChange={handleStartDateChange}
        />
        <Input
          label="Capacity (seats)"
          type="number"
          min={1}
          required
          value={form.capacity}
          onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
        />
      </div>

      {mode === 'create' ? (
        <FilterDropdown
          label="Teacher (optional)"
          value={form.teacherId || '__none__'}
          placeholder="Assign later"
          options={[
            { value: '__none__', label: 'Assign later' },
            ...teachers.map((t) => ({
              value: t.id,
              label: t.fullName ? `${t.fullName} (${t.email})` : t.email,
            })),
          ]}
          onChange={(value) =>
            setForm((p) => ({
              ...p,
              teacherId: value === '__none__' ? '' : value,
            }))
          }
          contentClassName="min-w-72"
        />
      ) : null}

      <p className="text-xs text-muted-foreground">
        Batch fees:{' '}
        <AmountCell amount={effectiveEnrollmentFee} className="inline font-medium text-foreground" />{' '}
        entry ·{' '}
        <AmountCell amount={effectiveMonthlyFee} className="inline font-medium text-foreground" />{' '}
        monthly. Defaults come from the course template and academy due window.
      </p>

      <div className="rounded-xl border border-border/70">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex min-h-11 w-full items-center justify-between px-4 py-2 text-left text-sm font-medium text-foreground"
        >
          <span>Advanced overrides (fees, window, due days, discount)</span>
          {advancedOpen ? (
            <ChevronUpIcon className="size-4 text-muted-foreground" />
          ) : (
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          )}
        </button>

        {advancedOpen ? (
          <div className="space-y-4 border-t border-border/60 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Enrollment fee override (৳)"
                inputMode="decimal"
                placeholder={selectedCourse?.enrollmentFee ?? 'Course default'}
                value={form.enrollmentFee}
                onChange={(e) =>
                  setForm((p) => ({ ...p, enrollmentFee: e.target.value }))
                }
              />
              <Input
                label="Monthly fee override (৳)"
                inputMode="decimal"
                placeholder={selectedCourse?.monthlyFee ?? 'Course default'}
                value={form.monthlyFee}
                onChange={(e) =>
                  setForm((p) => ({ ...p, monthlyFee: e.target.value }))
                }
              />
            </div>

            <Input
              label="Entry discount (%)"
              type="number"
              min={0}
              max={100}
              value={form.entryDiscountPercent}
              onChange={(e) =>
                setForm((p) => ({ ...p, entryDiscountPercent: e.target.value }))
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DateTimePicker
                label="Enrollment opens (Asia/Dhaka)"
                required
                value={form.enrollmentOpensAt}
                onChange={(enrollmentOpensAt) =>
                  setForm((p) => ({ ...p, enrollmentOpensAt }))
                }
              />
              <DateTimePicker
                label="Enrollment closes (Asia/Dhaka)"
                required
                value={form.enrollmentClosesAt}
                onChange={(enrollmentClosesAt) => {
                  setCloseTouched(true)
                  setForm((p) => ({ ...p, enrollmentClosesAt }))
                }}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Due day start"
                type="number"
                min={1}
                max={28}
                value={form.dueDayStart}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dueDayStart: e.target.value }))
                }
              />
              <Input
                label="Due day end"
                type="number"
                min={1}
                max={28}
                value={form.dueDayEnd}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dueDayEnd: e.target.value }))
                }
              />
            </div>
          </div>
        ) : null}
      </div>

      {validation.errors.length > 0 ? (
        <p className="text-sm text-status-overdue" role="alert">
          {validation.errors[0]}
        </p>
      ) : null}

      {error ? (
        <p className="text-sm text-status-overdue" role="alert">
          {error}
        </p>
      ) : null}

      {!formId ? (
        <div className="flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            className="min-h-11"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="min-h-11"
            loading={isSubmitting}
            disabled={validation.errors.length > 0}
          >
            {isSubmitting
              ? 'Saving…'
              : mode === 'create'
                ? 'Create batch'
                : 'Save changes'}
          </Button>
        </div>
      ) : null}
    </form>
  )
}

/** Modal wrapper that keeps Cancel / Save pinned in the sticky modal footer. */
export function BatchFormModal({
  title,
  mode,
  batchId,
  initial,
  courses,
  onClose,
  onSaved,
}: {
  title: string
  mode: 'create' | 'edit'
  batchId?: string
  initial: BatchFormState
  courses: Course[]
  onClose: () => void
  onSaved: (mode: 'create' | 'edit') => void
}) {
  const formId = `batch-modal-form-${mode}`
  const [formState, setFormState] = useState({
    isSubmitting: false,
    hasErrors: false,
  })

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11"
            onClick={onClose}
            disabled={formState.isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            className="min-h-11"
            loading={formState.isSubmitting}
            disabled={formState.hasErrors}
          >
            {formState.isSubmitting
              ? 'Saving…'
              : mode === 'create'
                ? 'Create batch'
                : 'Save changes'}
          </Button>
        </>
      }
    >
      <BatchForm
        mode={mode}
        batchId={batchId}
        initial={initial}
        courses={courses}
        onCancel={onClose}
        onSaved={onSaved}
        formId={formId}
        onStateChange={setFormState}
      />
    </Modal>
  )
}
