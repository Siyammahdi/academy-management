import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { JOB_NAMES, QUEUE_NAMES } from './queues';

export interface JobStatusItem {
  key: 'penalty' | 'billing' | 'expiry';
  queue: string;
  pattern: string | null;
  timezone: string;
  lastRunAt: string | null;
  lastStatus: 'completed' | 'failed' | 'none';
  nextRunAt: string | null;
}

@Controller('jobs')
export class JobsController {
  constructor(
    @InjectQueue(QUEUE_NAMES.penaltySweep) private readonly penaltyQueue: Queue,
    @InjectQueue(QUEUE_NAMES.billingGeneration)
    private readonly billingQueue: Queue,
    @InjectQueue(QUEUE_NAMES.gatewayExpiry)
    private readonly expiryQueue: Queue,
  ) {}

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Get('status')
  async status(): Promise<{ jobs: JobStatusItem[] }> {
    const entries: Array<{
      key: JobStatusItem['key'];
      queueName: string;
      queue: Queue;
    }> = [
      {
        key: 'billing',
        queueName: QUEUE_NAMES.billingGeneration,
        queue: this.billingQueue,
      },
      {
        key: 'penalty',
        queueName: QUEUE_NAMES.penaltySweep,
        queue: this.penaltyQueue,
      },
      {
        key: 'expiry',
        queueName: QUEUE_NAMES.gatewayExpiry,
        queue: this.expiryQueue,
      },
    ];

    const jobs = await Promise.all(
      entries.map(async ({ key, queueName, queue }): Promise<JobStatusItem> => {
        try {
          const [schedulers, completed, failed] = await Promise.all([
            queue.getJobSchedulers(),
            queue.getCompleted(0, 0),
            queue.getFailed(0, 0),
          ]);
          const scheduler = schedulers[0];
          const lastCompleted = completed[0];
          const lastFailed = failed[0];

          const completedTs = lastCompleted?.finishedOn ?? lastCompleted?.processedOn ?? 0;
          const failedTs = lastFailed?.finishedOn ?? lastFailed?.processedOn ?? 0;

          let lastRunAt: string | null = null;
          let lastStatus: JobStatusItem['lastStatus'] = 'none';
          if (completedTs > 0 || failedTs > 0) {
            if (completedTs >= failedTs) {
              lastRunAt = new Date(completedTs).toISOString();
              lastStatus = 'completed';
            } else {
              lastRunAt = new Date(failedTs).toISOString();
              lastStatus = 'failed';
            }
          }

          return {
            key,
            queue: queueName,
            pattern: scheduler?.pattern ?? null,
            timezone: scheduler?.tz ?? 'Asia/Dhaka',
            lastRunAt,
            lastStatus,
            nextRunAt: scheduler?.next
              ? new Date(scheduler.next).toISOString()
              : null,
          };
        } catch {
          return {
            key,
            queue: queueName,
            pattern: null,
            timezone: 'Asia/Dhaka',
            lastRunAt: null,
            lastStatus: 'none',
            nextRunAt: null,
          };
        }
      }),
    );

    return { jobs };
  }

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Post('penalty-sweep/trigger')
  async triggerPenaltySweep(): Promise<{ jobId: string }> {
    const job = await this.penaltyQueue.add(JOB_NAMES.penaltySweep, {});
    return { jobId: job.id ?? '' };
  }

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Post('billing-generation/trigger')
  async triggerBillingGeneration(): Promise<{ jobId: string }> {
    const job = await this.billingQueue.add(JOB_NAMES.billingGeneration, {});
    return { jobId: job.id ?? '' };
  }

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Post('gateway-expiry/trigger')
  async triggerGatewayExpiry(): Promise<{ jobId: string }> {
    const job = await this.expiryQueue.add(JOB_NAMES.gatewayExpiry, {});
    return { jobId: job.id ?? '' };
  }
}
