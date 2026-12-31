import { BadRequestException, Injectable } from '@nestjs/common';
import type { AuthUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

export interface AcademySettingsResponse {
  defaultDueDayStart: number;
  defaultDueDayEnd: number;
  penaltyDay: number;
  timezone: 'Asia/Dhaka';
  updatedAt: string;
}

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async get(): Promise<AcademySettingsResponse> {
    const row = await this.prisma.academySettings.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        defaultDueDayStart: 1,
        defaultDueDayEnd: 5,
      },
    });
    return this.present(row);
  }

  async update(
    dto: UpdateSettingsDto,
    actor: AuthUser,
  ): Promise<AcademySettingsResponse> {
    if (dto.defaultDueDayStart > dto.defaultDueDayEnd) {
      throw new BadRequestException(
        'Due window start day must be less than or equal to end day.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const before = await tx.academySettings.upsert({
        where: { id: 1 },
        update: {},
        create: { id: 1, defaultDueDayStart: 1, defaultDueDayEnd: 5 },
      });

      const after = await tx.academySettings.update({
        where: { id: 1 },
        data: {
          defaultDueDayStart: dto.defaultDueDayStart,
          defaultDueDayEnd: dto.defaultDueDayEnd,
        },
      });

      await this.audit.record(
        {
          actorUserId: actor.id,
          action: 'settings_updated',
          targetType: 'AcademySettings',
          targetId: '1',
          details: {
            before: {
              defaultDueDayStart: before.defaultDueDayStart,
              defaultDueDayEnd: before.defaultDueDayEnd,
              penaltyDay: before.defaultDueDayEnd + 1,
            },
            after: {
              defaultDueDayStart: after.defaultDueDayStart,
              defaultDueDayEnd: after.defaultDueDayEnd,
              penaltyDay: after.defaultDueDayEnd + 1,
            },
          },
        },
        tx,
      );

      return this.present(after);
    });
  }

  private present(row: {
    defaultDueDayStart: number;
    defaultDueDayEnd: number;
    updatedAt: Date;
  }): AcademySettingsResponse {
    return {
      defaultDueDayStart: row.defaultDueDayStart,
      defaultDueDayEnd: row.defaultDueDayEnd,
      penaltyDay: row.defaultDueDayEnd + 1,
      timezone: 'Asia/Dhaka',
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
