import type { BatchStatus } from '@/lib/api-client'
import {
  dhakaDateInputToIso,
  dhakaDateTimeInputToIso,
  formatDayMonth,
} from '@/lib/format'

export interface BatchDateFields {
  status: BatchStatus
  courseStartDate: string | Date
  enrollmentOpensAt: string | Date
  enrollmentClosesAt: string | Date
}

/**
 * Mirrors api/src/common/utils/batch-status.ts so public, admin, teacher,
 * and student always display the exact same batch status.
 */
export function deriveBatchStatus(
  batch: BatchDateFields,
  now: Date = new Date(),
): BatchStatus {
  if (batch.status === 'completed') return 'completed'

  const startsAt =
    batch.courseStartDate instanceof Date
      ? batch.courseStartDate
      : new Date(batch.courseStartDate)
  const opensAt =
    batch.enrollmentOpensAt instanceof Date
      ? batch.enrollmentOpensAt
      : new Date(batch.enrollmentOpensAt)
  const closesAt =
    batch.enrollmentClosesAt instanceof Date
      ? batch.enrollmentClosesAt
      : new Date(batch.enrollmentClosesAt)

  if (now.getTime() >= startsAt.getTime()) return 'running'
  if (
    now.getTime() >= opensAt.getTime() &&
    now.getTime() <= closesAt.getTime()
  ) {
    return 'enrolling'
  }
  return 'upcoming'
}

/** Display helper for a batch's discounted entry fee (FEE-05). */
export function batchEntryFee(batch: {
  enrollmentFee: string
  entryDiscountPercent: number
}): string {
  const fee = Number.parseFloat(batch.enrollmentFee)
  if (!Number.isFinite(fee)) return '0.00'
  const pct = Math.min(100, Math.max(0, batch.entryDiscountPercent || 0))
  return (fee * (1 - pct / 100)).toFixed(2)
}

/**
 * One readable timing summary line in Asia/Dhaka:
 * e.g. "Enrolls 1–30 Sept · Starts 9 Sept · Dues 1–5 monthly · 30 seats"
 */
export function buildBatchTimingSummary(input: {
  enrollmentOpensAt: string
  enrollmentClosesAt: string
  courseStartDate: string
  dueDayStart: number
  dueDayEnd: number
  capacity: number
}): string {
  const parts: string[] = []

  if (input.enrollmentOpensAt && input.enrollmentClosesAt) {
    const openIso = input.enrollmentOpensAt.includes('T')
      ? dhakaDateTimeInputToIso(input.enrollmentOpensAt)
      : dhakaDateInputToIso(input.enrollmentOpensAt)
    const closeIso = input.enrollmentClosesAt.includes('T')
      ? dhakaDateTimeInputToIso(input.enrollmentClosesAt)
      : dhakaDateInputToIso(input.enrollmentClosesAt)
    parts.push(`Enrolls ${formatDayMonth(openIso)}–${formatDayMonth(closeIso)}`)
  }

  if (input.courseStartDate) {
    const startIso = dhakaDateInputToIso(input.courseStartDate)
    parts.push(`Starts ${formatDayMonth(startIso)}`)
  }

  if (input.dueDayStart && input.dueDayEnd) {
    parts.push(
      input.dueDayStart === input.dueDayEnd
        ? `Due day ${input.dueDayEnd} monthly`
        : `Dues ${input.dueDayStart}–${input.dueDayEnd} monthly`,
    )
  }

  if (Number.isFinite(input.capacity) && input.capacity > 0) {
    parts.push(`${input.capacity} seat${input.capacity === 1 ? '' : 's'}`)
  }

  return parts.join(' · ')
}

export interface BatchTimingValidation {
  errors: string[]
  warnings: string[]
}

export function validateBatchTiming(input: {
  enrollmentOpensAt: string
  enrollmentClosesAt: string
  courseStartDate: string
  dueDayStart: number
  dueDayEnd: number
}): BatchTimingValidation {
  const errors: string[] = []
  const warnings: string[] = []

  const openMs = input.enrollmentOpensAt
    ? new Date(dhakaDateTimeInputToIso(input.enrollmentOpensAt)).getTime()
    : Number.NaN
  const closeMs = input.enrollmentClosesAt
    ? new Date(dhakaDateTimeInputToIso(input.enrollmentClosesAt)).getTime()
    : Number.NaN
  const startMs = input.courseStartDate
    ? new Date(dhakaDateInputToIso(input.courseStartDate)).getTime()
    : Number.NaN

  if (!Number.isNaN(openMs) && !Number.isNaN(closeMs) && openMs >= closeMs) {
    errors.push('Enrollment close must be after enrollment open.')
  }
  if (!Number.isNaN(closeMs) && !Number.isNaN(startMs) && closeMs > startMs) {
    warnings.push(
      'Enrollment closes after the class start date — late students will be able to self-enroll while the window is open.',
    )
  }
  if (
    Number.isFinite(input.dueDayStart) &&
    Number.isFinite(input.dueDayEnd) &&
    input.dueDayStart > input.dueDayEnd
  ) {
    errors.push('Due day start cannot be after due day end.')
  }
  if (
    !Number.isFinite(input.dueDayStart) ||
    !Number.isFinite(input.dueDayEnd) ||
    input.dueDayStart < 1 ||
    input.dueDayEnd > 28
  ) {
    errors.push('Due days must be between 1 and 28.')
  }

  return { errors, warnings }
}
