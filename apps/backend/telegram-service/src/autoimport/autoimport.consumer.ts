import { Process, Processor } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bull';
import { AutoImportJobPayload } from './dto';
import { AUTO_IMPORT_JOB, AUTO_IMPORT_QUEUE } from './autoimport.service';
import { AutoImportDatabaseProvider } from './provider/autoimport.db.provider';
import { CmsPublicationGrpcProvider } from './provider/cms.grpc.provider';

/**
 * Processes the import jobs of the auto-import.
 *
 * The job asks cms-service to create a publication for the messages and
 * moves the watermark of the channel forward — the watermark is only moved
 * after a successful import, so a failed import is retried by bull and the
 * messages are not lost.
 */
@Processor(AUTO_IMPORT_QUEUE)
@Injectable()
export class AutoImportConsumer {
  private readonly logger = new Logger(AutoImportConsumer.name);

  constructor(
    private readonly cms: CmsPublicationGrpcProvider,
    private readonly database: AutoImportDatabaseProvider,
  ) {}

  @Process(AUTO_IMPORT_JOB)
  async import(job: Job<AutoImportJobPayload>) {
    const { channelId, organizationId, messageIds, groupedId, planName } =
      job.data;

    const response = await this.cms.autoImportTelegramMessages({
      channelId,
      messageIds,
      groupedId,
      planName,
      organizationId,
    });

    if (response.error) {
      throw new Error(
        response.error.message ?? 'The auto import of the messages failed',
      );
    }

    const lastImportedTgId = Math.max(
      ...messageIds.map((messageId) => Number(messageId)),
    );
    await this.database.setChannelLastImportedTgId({
      id: channelId,
      organizationId,
      lastImportedTgId,
    });

    this.logger.log(
      `Imported the messages ${messageIds.join(',')} of channel ${channelId} into the publication ${response.success?.publicationId}`,
    );

    return response.success;
  }
}
