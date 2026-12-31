import { BatchStatus, Prisma } from '@prisma/client';

export interface BatchDateFields {
  status: BatchStatus;
  courseStartDate: Date | string;
  enrollmentOpensAt: Date | string;
  enrollmentClosesAt: Date | string;
}

/**
 * Single source of truth for batch lifecycle status.
 *
 * - `completed` is manually confirmed by admin and always wins.
 * - Otherwise derived purely from dates:
 *   - now >= courseStartDate -> `running`
 *   - enrollmentOpensAt <= now <= enrollmentClosesAt -> `enrolling`
 *   - otherwise -> `upcoming`
 */
export function deriveBatchStatus(
  batch: BatchDateFields,
  now: Date = new Date(),
): BatchStatus {
  if (batch.status === BatchStatus.completed) {
    return BatchStatus.completed;
  }
  const startsAt =
    batch.courseStartDate instanceof Date
      ? batch.courseStartDate
      : new Date(batch.courseStartDate);
  const opensAt =
    batch.enrollmentOpensAt instanceof Date
      ? batch.enrollmentOpensAt
      : new Date(batch.enrollmentOpensAt);
  const closesAt =
    batch.enrollmentClosesAt instanceof Date
      ? batch.enrollmentClosesAt
      : new Date(batch.enrollmentClosesAt);

  if (now.getTime() >= startsAt.getTime()) {
    return BatchStatus.running;
  }
  if (
    now.getTime() >= opensAt.getTime() &&
    now.getTime() <= closesAt.getTime()
  ) {
    return BatchStatus.enrolling;
  }
  return BatchStatus.upcoming;
}

export function withDerivedBatchStatus<T extends BatchDateFields>(
  batch: T,
  now: Date = new Date(),
): T {
  return {
    ...batch,
    status: deriveBatchStatus(batch, now),
  };
}

/**
 * Prisma WHERE clause matching the exact same rules as `deriveBatchStatus`.
 */
export function batchStatusWhere(
  status: BatchStatus,
  now: Date = new Date(),
): Prisma.BatchWhereInput {
  if (status === BatchStatus.completed) {
    return { status: BatchStatus.completed };
  }
  if (status === BatchStatus.running) {
    return {
      status: { not: BatchStatus.completed },
      courseStartDate: { lte: now },
    };
  }
  if (status === BatchStatus.enrolling) {
    return {
      status: { not: BatchStatus.completed },
      courseStartDate: { gt: now },
      enrollmentOpensAt: { lte: now },
      enrollmentClosesAt: { gte: now },
    };
  }
  // upcoming
  return {
    status: { not: BatchStatus.completed },
    courseStartDate: { gt: now },
    OR: [
      { enrollmentOpensAt: { gt: now } },
      { enrollmentClosesAt: { lt: now } },
    ],
  };
}
