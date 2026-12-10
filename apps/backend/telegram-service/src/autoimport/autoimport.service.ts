import { InjectQueue } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bull';
import { AutoImportJobPayload } from './dto';

export const AUTO_IMPORT_QUEUE = 'telegram:autoimport';
export const AUTO_IMPORT_JOB = 'import';

/**
 * Creates the import jobs of the auto-import.
 *
 * The job id is deterministic: the same group of messages can be enqueued
 * only once, a duplicate enqueue is ignored by bull while the original job
 * is queued or active. Together with the watermark of the channel and the
 * duplicate check of cms-service this gives three layers of protection
 * against a double import.
 */
@Injectable()
export class AutoImportService {
  private readonly logger = new Logger(AutoImportService.name);

  constructor(@InjectQueue(AUTO_IMPORT_QUEUE) private readonly queue: Queue) {}

  /**
   * Deterministic job id of a group of messages.
   */
  buildJobId(channelId: string, groupKey: string): string {
    return `autoimport:${channelId}:${groupKey}`;
  }

  /**
   * Key of a group of messages: the album id for an album, the id of the
   * message itself for a plain message.
   */
  buildGroupKey(messageIds: string[], groupedId?: string): string {
    if (groupedId) return `album-${groupedId}`;
    return `msg-${Math.max(...messageIds.map((id) => Number(id)))}`;
  }

  /**
   * Enqueues the import of a group of messages.
   */
  async enqueue(payload: AutoImportJobPayload): Promise<void> {
    const jobId = this.buildJobId(
      payload.channelId,
      this.buildGroupKey(payload.messageIds, payload.groupedId),
    );

    const job = await this.queue.add(AUTO_IMPORT_JOB, payload, {
      jobId,
      removeOnComplete: true,
      removeOnFail: false,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    });

    this.logger.log(
      `Queued the auto import of ${payload.messageIds.length} message(s) of channel ${payload.channelId} (job ${job.id})`,
    );
  }
}
