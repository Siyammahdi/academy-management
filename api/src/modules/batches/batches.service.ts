import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Batch, BatchStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateBatchDto } from './dto/create-batch.dto';
import { UpdateBatchDto } from './dto/update-batch.dto';
import { ChangeBatchStatusDto } from './dto/change-batch-status.dto';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
import { UpdateClassLinkDto } from './dto/update-class-link.dto';
import {
  Paginated,
  PaginationQuery,
  buildPaginatedResult,
  resolvePagination,
} from '../../common/utils/pagination';
import {
  batchStatusWhere,
  deriveBatchStatus,
  withDerivedBatchStatus,
} from '../../common/utils/batch-status';

export interface BatchTeacherSummary {
  userId: string;
  email: string;
  fullName: string | null;
}

export type BatchWithSeats = Batch & {
  seatsRemaining: number;
  teachers: BatchTeacherSummary[];
};

export interface BatchListQuery extends PaginationQuery {
  status?: string;
  courseId?: string;
  /**
   * When true/"true", only batches whose enrollment window contains now
   * (ENR-02). Independent of lifecycle status — a `running` cohort with
   * an open window is still enrollable. Excludes `completed`.
   */
  open?: string | boolean;
}

/** ENR-02 open window — used by list `?open=true` and course open-batch embeds. */
export function openEnrollmentWindowWhere(
  now: Date = new Date(),
): Prisma.BatchWhereInput {
  return {
    enrollmentOpensAt: { lte: now },
    enrollmentClosesAt: { gte: now },
    status: { not: BatchStatus.completed },
  };
}

export interface RosterEntry {
  /** Enrollment row id — required for admin withdraw. */
  enrollmentId: string;
  studentId: string;
  fullName: string;
  phone: string;
  enrollmentStatus: string;
  inPenalty: boolean;
  enrolledAt: Date;
}

// Roster/capacity count both count a seat as "taken" the same way (doc 05 §4.1)
const ACTIVE_ENROLLMENT_STATUSES = ['pending', 'active'] as const;

function isBatchStatus(value: string): value is BatchStatus {
  return (Object.values(BatchStatus) as string[]).includes(value);
}

function toAuditSnapshot(batch: Batch): Prisma.InputJsonObject {
  return {
    name: batch.name,
    capacity: batch.capacity,
    entryDiscountPercent: batch.entryDiscountPercent,
    enrollmentFee: batch.enrollmentFee.toString(),
    monthlyFee: batch.monthlyFee.toString(),
    courseStartDate: batch.courseStartDate,
    enrollmentOpensAt: batch.enrollmentOpensAt,
    enrollmentClosesAt: batch.enrollmentClosesAt,
    dueDayStart: batch.dueDayStart,
    dueDayEnd: batch.dueDayEnd,
    status: batch.status,
  };
}

@Injectable()
export class BatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(query: BatchListQuery): Promise<Paginated<Batch>> {
    const { page, limit, skip, take } = resolvePagination(query);
    const where: Prisma.BatchWhereInput = {};

    const now = new Date();
    if (query.status !== undefined) {
      if (!isBatchStatus(query.status)) {
        throw new BadRequestException(`Invalid status filter: ${query.status}`);
      }
      Object.assign(where, batchStatusWhere(query.status, now));
    }
    if (query.courseId !== undefined) {
      where.courseId = query.courseId;
    }
    if (query.open === true || query.open === 'true') {
      Object.assign(where, openEnrollmentWindowWhere(now));
    }

    const openOnly = query.open === true || query.open === 'true';
    const [data, total] = await this.prisma.$transaction([
      this.prisma.batch.findMany({
        where,
        skip,
        take,
        orderBy: openOnly
          ? { enrollmentClosesAt: 'asc' }
          : { createdAt: 'desc' },
      }),
      this.prisma.batch.count({ where }),
    ]);
    return buildPaginatedResult(
      data.map((b) => withDerivedBatchStatus(b, now)),
      total,
      page,
      limit,
    );
  }

  async getById(id: string): Promise<BatchWithSeats> {
    const batch = await this.prisma.batch.findUnique({
      where: { id },
      include: {
        teachers: {
          include: {
            user: { include: { student: { select: { fullName: true } } } },
          },
        },
      },
    });
    if (!batch) {
      throw new NotFoundException('Not found');
    }

    const activeCount = await this.prisma.enrollment.count({
      where: { batchId: id, status: { in: [...ACTIVE_ENROLLMENT_STATUSES] } },
    });

    const { teachers, ...rest } = batch;
    return {
      ...withDerivedBatchStatus(rest),
      seatsRemaining: Math.max(0, batch.capacity - activeCount),
      teachers: teachers.map((m) => ({
        userId: m.userId,
        email: m.user.email,
        fullName: m.user.student?.fullName ?? null,
      })),
    };
  }

  // doc 06 §1 — self-scoped read; not in doc 06's own endpoint table, but
  // there was previously no way for a teacher to discover which batches
  // they're assigned to at all (GET /batches is public/unscoped).
  async listMine(userId: string): Promise<BatchWithSeats[]> {
    const batches = await this.prisma.batch.findMany({
      where: { teachers: { some: { userId } } },
      include: {
        teachers: {
          include: {
            user: { include: { student: { select: { fullName: true } } } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (batches.length === 0) {
      return [];
    }

    const counts = await this.prisma.enrollment.groupBy({
      by: ['batchId'],
      where: {
        batchId: { in: batches.map((b) => b.id) },
        status: { in: [...ACTIVE_ENROLLMENT_STATUSES] },
      },
      _count: true,
    });
    const countByBatch = new Map(counts.map((c) => [c.batchId, c._count]));

    return batches.map(({ teachers, ...batch }) => ({
      ...withDerivedBatchStatus(batch),
      seatsRemaining: Math.max(
        0,
        batch.capacity - (countByBatch.get(batch.id) ?? 0),
      ),
      teachers: teachers.map((m) => ({
        userId: m.userId,
        email: m.user.email,
        fullName: m.user.student?.fullName ?? null,
      })),
    }));
  }

  // "Students at risk" on the teacher overview — defined as PEN-06's
  // inPenalty flag, the one real, already-tracked concept this maps to;
  // "overdue but not yet penalized" isn't computable anywhere yet (the
  // billing-periods module is an unbuilt stub).
  async countAtRisk(userId: string): Promise<{ count: number }> {
    const count = await this.prisma.enrollment.count({
      where: {
        inPenalty: true,
        batch: { teachers: { some: { userId } } },
      },
    });
    return { count };
  }

  async create(dto: CreateBatchDto, actor: AuthUser): Promise<Batch> {
    this.assertWindowOrdering(dto.enrollmentOpensAt, dto.enrollmentClosesAt);

    return this.prisma.$transaction(async (tx) => {
      const course = await tx.course.findUnique({
        where: { id: dto.courseId },
      });
      if (!course) {
        throw new NotFoundException('Not found');
      }

      const settings = await tx.academySettings.findUnique({
        where: { id: 1 },
      });
      const dueDayStart = dto.dueDayStart ?? settings?.defaultDueDayStart ?? 1;
      const dueDayEnd = dto.dueDayEnd ?? settings?.defaultDueDayEnd ?? 5;
      this.assertDueDayOrdering(dueDayStart, dueDayEnd);

      const enrollmentFee =
        dto.enrollmentFee !== undefined
          ? new Prisma.Decimal(dto.enrollmentFee)
          : course.enrollmentFee;
      const monthlyFee =
        dto.monthlyFee !== undefined
          ? new Prisma.Decimal(dto.monthlyFee)
          : course.monthlyFee;

      const courseStartDate = new Date(dto.courseStartDate);
      const enrollmentOpensAt = new Date(dto.enrollmentOpensAt);
      const enrollmentClosesAt = new Date(dto.enrollmentClosesAt);
      const derivedStatus = deriveBatchStatus({
        status: BatchStatus.upcoming,
        courseStartDate,
        enrollmentOpensAt,
        enrollmentClosesAt,
      });

      const batch = await tx.batch.create({
        data: {
          courseId: dto.courseId,
          name: dto.name,
          // Default copied from Course template; Advanced override allowed.
          enrollmentFee,
          monthlyFee,
          entryDiscountPercent: dto.entryDiscountPercent ?? 0,
          capacity: dto.capacity,
          courseStartDate,
          enrollmentOpensAt,
          enrollmentClosesAt,
          dueDayStart,
          dueDayEnd,
          status: derivedStatus,
        },
      });

      await this.audit.record(
        {
          actorUserId: actor.id,
          action: 'batch_created',
          targetType: 'Batch',
          targetId: batch.id,
          details: { after: toAuditSnapshot(batch) },
        },
        tx,
      );

      return withDerivedBatchStatus(batch);
    });
  }

  async update(id: string, dto: UpdateBatchDto): Promise<Batch> {
    const existing = await this.prisma.batch.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Not found');
    }

    const opensAt = dto.enrollmentOpensAt
      ? new Date(dto.enrollmentOpensAt)
      : existing.enrollmentOpensAt;
    const closesAt = dto.enrollmentClosesAt
      ? new Date(dto.enrollmentClosesAt)
      : existing.enrollmentClosesAt;
    this.assertWindowOrdering(opensAt, closesAt);

    const dueDayStart = dto.dueDayStart ?? existing.dueDayStart;
    const dueDayEnd = dto.dueDayEnd ?? existing.dueDayEnd;
    this.assertDueDayOrdering(dueDayStart, dueDayEnd);

    const courseStartDate = dto.courseStartDate
      ? new Date(dto.courseStartDate)
      : existing.courseStartDate;

    const updated = await this.prisma.batch.update({
      where: { id },
      data: {
        name: dto.name,
        capacity: dto.capacity,
        enrollmentFee:
          dto.enrollmentFee !== undefined
            ? new Prisma.Decimal(dto.enrollmentFee)
            : undefined,
        monthlyFee:
          dto.monthlyFee !== undefined
            ? new Prisma.Decimal(dto.monthlyFee)
            : undefined,
        entryDiscountPercent: dto.entryDiscountPercent,
        courseStartDate: dto.courseStartDate ? courseStartDate : undefined,
        enrollmentOpensAt: dto.enrollmentOpensAt ? opensAt : undefined,
        enrollmentClosesAt: dto.enrollmentClosesAt ? closesAt : undefined,
        dueDayStart: dto.dueDayStart,
        dueDayEnd: dto.dueDayEnd,
        status:
          existing.status === BatchStatus.completed
            ? BatchStatus.completed
            : deriveBatchStatus({
                status: existing.status,
                courseStartDate,
                enrollmentOpensAt: opensAt,
                enrollmentClosesAt: closesAt,
              }),
      },
    });
    return withDerivedBatchStatus(updated);
  }

  async changeStatus(
    id: string,
    dto: ChangeBatchStatusDto,
    actor: AuthUser,
  ): Promise<Batch> {
    if (dto.status !== BatchStatus.completed) {
      throw new BadRequestException(
        'Upcoming, Enrolling, and Running are derived automatically from batch dates. Only Completed can be confirmed manually.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const before = await tx.batch.findUnique({ where: { id } });
      if (!before) {
        throw new NotFoundException('Not found');
      }

      // BIL-11 — 'completed' stops future billing-period generation; that's
      // enforced by the generation job reading this status, not here.
      const after = await tx.batch.update({
        where: { id },
        data: { status: BatchStatus.completed },
      });

      await this.audit.record(
        {
          actorUserId: actor.id,
          action: 'batch_status_changed',
          targetType: 'Batch',
          targetId: id,
          details: {
            before: { status: deriveBatchStatus(before) },
            after: { status: after.status },
          },
        },
        tx,
      );

      return after;
    });
  }

  // Class links (Telegram/Zoom) + optional next-session schedule. Join opens
  // 5 minutes before classStartsAt and closes at classEndsAt (student UI).
  async updateClassLink(
    id: string,
    dto: UpdateClassLinkDto,
    actor: AuthUser,
  ): Promise<Batch> {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.batch.findUnique({ where: { id } });
      if (!before) {
        throw new NotFoundException('Not found');
      }

      const scheduleData: {
        classStartsAt?: Date | null;
        classEndsAt?: Date | null;
      } = {};

      if (dto.clearSchedule) {
        scheduleData.classStartsAt = null;
        scheduleData.classEndsAt = null;
      } else if (
        dto.classStartsAt !== undefined ||
        dto.classEndsAt !== undefined
      ) {
        if (!dto.classStartsAt || !dto.classEndsAt) {
          throw new BadRequestException(
            'Both classStartsAt and classEndsAt are required for a class schedule.',
          );
        }
        const startsAt = new Date(dto.classStartsAt);
        const endsAt = new Date(dto.classEndsAt);
        if (!(startsAt < endsAt)) {
          throw new BadRequestException(
            'classStartsAt must be before classEndsAt',
          );
        }
        scheduleData.classStartsAt = startsAt;
        scheduleData.classEndsAt = endsAt;
      }

      const after = await tx.batch.update({
        where: { id },
        data: {
          classLink: dto.classLink,
          ...scheduleData,
        },
      });

      await this.audit.record(
        {
          actorUserId: actor.id,
          action: 'class_link_updated',
          targetType: 'Batch',
          targetId: id,
          details: {
            before: {
              classLink: before.classLink,
              classStartsAt: before.classStartsAt?.toISOString() ?? null,
              classEndsAt: before.classEndsAt?.toISOString() ?? null,
            },
            after: {
              classLink: after.classLink,
              classStartsAt: after.classStartsAt?.toISOString() ?? null,
              classEndsAt: after.classEndsAt?.toISOString() ?? null,
            },
          },
        },
        tx,
      );

      return after;
    });
  }

  async assignTeacher(batchId: string, dto: AssignTeacherDto): Promise<void> {
    const [batch, user] = await Promise.all([
      this.prisma.batch.findUnique({ where: { id: batchId } }),
      this.prisma.user.findUnique({ where: { id: dto.userId } }),
    ]);
    if (!batch || !user) {
      throw new NotFoundException('Not found');
    }

    try {
      await this.prisma.batchTeacher.create({
        data: { batchId, userId: dto.userId },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Teacher is already assigned to this batch',
        );
      }
      throw error;
    }
  }

  async removeTeacher(batchId: string, userId: string): Promise<void> {
    const existing = await this.prisma.batchTeacher.findUnique({
      where: { batchId_userId: { batchId, userId } },
    });
    if (!existing) {
      throw new NotFoundException('Not found');
    }
    await this.prisma.batchTeacher.delete({ where: { id: existing.id } });
  }

  async getRoster(batchId: string): Promise<RosterEntry[]> {
    const batch = await this.prisma.batch.findUnique({
      where: { id: batchId },
    });
    if (!batch) {
      throw new NotFoundException('Not found');
    }

    const enrollments = await this.prisma.enrollment.findMany({
      where: { batchId },
      include: { student: true },
      orderBy: { enrolledAt: 'asc' },
    });

    return enrollments.map((enrollment) => ({
      enrollmentId: enrollment.id,
      studentId: enrollment.student.studentId,
      fullName: enrollment.student.fullName,
      phone: enrollment.student.phone,
      enrollmentStatus: enrollment.status,
      inPenalty: enrollment.inPenalty,
      enrolledAt: enrollment.enrolledAt,
    }));
  }

  private assertWindowOrdering(
    opensAt: Date | string,
    closesAt: Date | string,
  ): void {
    const opens = opensAt instanceof Date ? opensAt : new Date(opensAt);
    const closes = closesAt instanceof Date ? closesAt : new Date(closesAt);
    if (!(opens < closes)) {
      throw new BadRequestException(
        'enrollmentOpensAt must be before enrollmentClosesAt',
      );
    }
  }

  private assertDueDayOrdering(dueDayStart: number, dueDayEnd: number): void {
    if (dueDayStart > dueDayEnd) {
      throw new BadRequestException(
        'dueDayStart must be less than or equal to dueDayEnd',
      );
    }
  }
}
