import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthUser } from '../../common/decorators/current-user.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { JOB_NAMES, QUEUE_NAMES } from '../../jobs/queues';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import {
  AcademySettingsResponse,
  SettingsService,
} from './settings.service';

@Controller('settings')
export class SettingsController {
  constructor(
    private readonly settingsService: SettingsService,
    @InjectQueue(QUEUE_NAMES.penaltySweep) private readonly penaltyQueue: Queue,
  ) {}

  @Public()
  @Get()
  get(): Promise<AcademySettingsResponse> {
    return this.settingsService.get();
  }

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Patch()
  async update(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<AcademySettingsResponse> {
    const updated = await this.settingsService.update(dto, actor);

    // Keep the repeatable penalty-sweep schedule aligned with due window end + 1.
    try {
      const schedulers = await this.penaltyQueue.getJobSchedulers();
      for (const s of schedulers) {
        if (s.name === JOB_NAMES.penaltySweep && s.key) {
          await this.penaltyQueue.removeJobScheduler(s.key);
        }
      }
      await this.penaltyQueue.add(
        JOB_NAMES.penaltySweep,
        {},
        {
          repeat: {
            pattern: `0 0 ${updated.penaltyDay} * *`,
            tz: 'Asia/Dhaka',
          },
          removeOnComplete: 100,
          removeOnFail: 500,
        },
      );
    } catch {
      // Settings persisted in DB; scheduler will reconcile on next worker restart.
    }

    return updated;
  }
}
