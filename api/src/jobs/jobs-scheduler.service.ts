import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { JOB_NAMES, JOB_SCHEDULES, QUEUE_NAMES } from './queues';

@Injectable()
export class JobsSchedulerService implements OnApplicationBootstrap {
  private readonly logger = new Logger(JobsSchedulerService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.penaltySweep) private readonly penaltyQueue: Queue,
    @InjectQueue(QUEUE_NAMES.billingGeneration)
    private readonly billingQueue: Queue,
    @InjectQueue(QUEUE_NAMES.gatewayExpiry)
    private readonly expiryQueue: Queue,
    private readonly prisma: PrismaService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const jobOptions = { removeOnComplete: 100, removeOnFail: 500 };

    let penaltyDay = 6;
    try {
      const settings = await this.prisma.academySettings.findUnique({
        where: { id: 1 },
      });
      if (settings) {
        penaltyDay = settings.defaultDueDayEnd + 1;
      }
    } catch {
      // Fallback to default day 6 if table not migrated yet during boot.
    }

    const penaltyPattern = `0 0 ${penaltyDay} * *`;

    await this.penaltyQueue.add(
      JOB_NAMES.penaltySweep,
      {},
      {
        repeat: { pattern: penaltyPattern, tz: 'Asia/Dhaka' },
        ...jobOptions,
      },
    );
    await this.billingQueue.add(
      JOB_NAMES.billingGeneration,
      {},
      { repeat: JOB_SCHEDULES[QUEUE_NAMES.billingGeneration], ...jobOptions },
    );
    await this.expiryQueue.add(
      JOB_NAMES.gatewayExpiry,
      {},
      { repeat: JOB_SCHEDULES[QUEUE_NAMES.gatewayExpiry], ...jobOptions },
    );

    this.logger.log(
      `Repeatable jobs registered: penalty-sweep (${penaltyPattern} Asia/Dhaka), ` +
        'billing-generation (0 1 1 * * Asia/Dhaka), gateway-expiry (every 15 min).',
    );
  }
}
