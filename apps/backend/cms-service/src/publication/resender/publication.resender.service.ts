import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { AuditLogService } from '../../audit-log';

export interface PublicationStatusInfo {
  id: string;
  lastAttemptAt: number;
  lastError: string;
  attemptCount: number;
  inDLQ: boolean;
}

@Injectable()
export class PublicationResenderService {
  private readonly logger = new Logger(PublicationResenderService.name);

  constructor(
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    @InjectQueue('publications:dlq') private dlq: Queue,
    private readonly auditLog: AuditLogService,
  ) {}

  async resendPublicationById(
    id: string,
    organizationId: string,
  ): Promise<void> {
    const dlqJobs = await this.dlq.getJobs([
      'waiting',
      'active',
      'delayed',
      'failed',
      'completed',
    ]);
    const target = dlqJobs.find(
      (job) =>
        (job.data as { id?: string; organizationId?: string })?.id === id &&
        (job.data as { organizationId?: string })?.organizationId ===
          organizationId,
    );
    if (!target) {
      throw new Error(
        `resendPublicationById::no DLQ job found for publication ${id}`,
      );
    }
    const original = target.data as Record<string, unknown>;
    await target.remove();
    await this.publicationQueue.add('publish', {
      id: original.id,
      organizationId,
    });
    this.logger.log(
      `resendPublicationById::moved ${id} from DLQ to cms:publication`,
    );
    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationResend',
      resourceType: 'Publication',
      resourceId: id,
      publicationId: id,
    });
  }

  async getPublicationStatus(
    id: string,
    organizationId: string,
  ): Promise<PublicationStatusInfo> {
    const dlqJobs = await this.dlq.getJobs([
      'waiting',
      'active',
      'delayed',
      'failed',
      'completed',
    ]);
    const target = dlqJobs.find(
      (job) =>
        (job.data as { id?: string; organizationId?: string })?.id === id &&
        (job.data as { organizationId?: string })?.organizationId ===
          organizationId,
    );
    if (!target) {
      return {
        id,
        lastAttemptAt: 0,
        lastError: '',
        attemptCount: 0,
        inDLQ: false,
      };
    }
    const data = target.data as {
      id?: string;
      lastError?: string;
      lastAttemptAt?: number;
      attemptCount?: number;
    };
    return {
      id,
      lastAttemptAt: data.lastAttemptAt ?? 0,
      lastError: (data.lastError ?? 0) ? (data.lastError ?? '') : '',
      attemptCount: data.attemptCount ?? 0,
      inDLQ: true,
    };
  }
}
