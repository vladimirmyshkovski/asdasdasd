import {
  Processor,
  Process,
  InjectQueue,
  OnQueueActive,
  OnQueueWaiting,
  OnQueueError,
  OnQueueCompleted,
  OnQueueFailed,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job, Queue } from 'bull';
import { UpdatePublicationByIdRequestDto } from '@kvads/proto/target/cms/publication/dto/updatePublicationById.dto';
import { PublicationService } from '../publication.service';
import { PublicationPublisherService } from '../publisher/publication.publisher.service';

const RETRY_DELAYS_MS = [5_000, 30_000, 120_000, 600_000, 1_800_000];
const MAX_ATTEMPTS = RETRY_DELAYS_MS.length;

function backoffWithJitter(baseMs: number): number {
  const jitter = baseMs * 0.2 * (Math.random() * 2 - 1);
  return Math.max(0, Math.round(baseMs + jitter));
}

@Processor('cms:publication')
export class PublicationConsumer {
  private readonly logger = new Logger(PublicationConsumer.name);

  constructor(
    private publicationService: PublicationService,
    private publicationPublisherService: PublicationPublisherService,
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    @InjectQueue('publications:dlq') private dlq: Queue,
  ) {}

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Completed job ${job.id} of type ${job.name}`);
  }

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.debug(`Processing job ${job.id} of type ${job.name}`);
  }

  @OnQueueWaiting()
  onWaiting(job: Job) {
    this.logger.debug(`Waiting job ${job.id} of type ${job.name}`);
  }

  @OnQueueFailed()
  async onFailed(job: Job, error: Error) {
    this.logger.error(
      `Job ${job.id} of type ${job.name} failed: ${error.message}`,
      error.stack,
    );
  }

  @OnQueueError()
  onError(error: Error) {
    this.logger.error(`Queue error: ${error.message}`, error.stack);
  }

  @Process('publish')
  async publish(job: Job<{ id: string; organizationId: string }>) {
    try {
      const data =
        await this.publicationPublisherService.publishPublicationById(job.data);
      return { ...data };
    } catch (err) {
      const attempt = (job.attemptsMade ?? 0) + 1;
      if (attempt < MAX_ATTEMPTS) {
        const delay = backoffWithJitter(RETRY_DELAYS_MS[attempt - 1]);
        await this.publicationQueue.add('publish', job.data, { delay });
        return { retried: true, nextAttempt: attempt + 1, delayMs: delay };
      }
      await this.dlq.add('publish', {
        ...job.data,
        lastError: (err as Error).message,
        lastAttemptAt: Date.now(),
        attemptCount: attempt,
      });
      throw err;
    }
  }

  @Process('update')
  async update(job: Job<UpdatePublicationByIdRequestDto>) {
    try {
      const data = await this.publicationService.updatePublicationById(
        job.data,
      );
      return { ...data };
    } catch (err) {
      const attempt = (job.attemptsMade ?? 0) + 1;
      if (attempt < MAX_ATTEMPTS) {
        const delay = backoffWithJitter(RETRY_DELAYS_MS[attempt - 1]);
        await this.publicationQueue.add('update', job.data, { delay });
        return { retried: true, nextAttempt: attempt + 1, delayMs: delay };
      }
      await this.dlq.add('update', {
        ...job.data,
        lastError: (err as Error).message,
        lastAttemptAt: Date.now(),
        attemptCount: attempt,
      });
      throw err;
    }
  }

  @Process('unpublish')
  async unpublish(job: Job<{ id: string; organizationId: string }>) {
    try {
      const data =
        await this.publicationPublisherService.unpublishPublicationById(
          job.data,
        );
      return { ...data };
    } catch (err) {
      const attempt = (job.attemptsMade ?? 0) + 1;
      if (attempt < MAX_ATTEMPTS) {
        const delay = backoffWithJitter(RETRY_DELAYS_MS[attempt - 1]);
        await this.publicationQueue.add('unpublish', job.data, { delay });
        return { retried: true, nextAttempt: attempt + 1, delayMs: delay };
      }
      await this.dlq.add('unpublish', {
        ...job.data,
        lastError: (err as Error).message,
        lastAttemptAt: Date.now(),
        attemptCount: attempt,
      });
      throw err;
    }
  }
}
