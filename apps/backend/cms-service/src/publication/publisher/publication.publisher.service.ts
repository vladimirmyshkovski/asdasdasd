import { PublicationStatus } from '@kvads/proto/target/cms/cms.interfaces';
import {
  FileRequestDto,
  GetPublicationByIdOutputDto,
} from '@kvads/proto/target/cms/publication/dto';
import {
  PublicationServiceErrorCode,
  type PublishPublicationByIdRequest,
  type PublishPublicationByIdResponse,
  type UnpublishPublicationByIdRequest,
  type UnpublishPublicationByIdResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import type {
  DeletePostByIdRequest,
  DeletePostByIdSuccessResponse,
  SendMessageInChannelByChannelIdSuccessResponse,
} from '@kvads/proto/target/telegram/channel.pb';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Queue } from 'bull';
import { ContentService } from '../../content';
import { PublicationCrudService } from '../crud/publication.crud.service';
import { PublishPostInputDto } from '../dto/publishPost.dto';
import {
  PublicationDatabaseProvider,
  PublicationJobDatabaseProvider,
} from '../provider';
import { TelegramChannelGrpcServiseProvider } from '../provider/grcp.channel.provider';
import { handlePublicationServiceError } from '../publication.handler';

/**
 * PublicationPublisherService — publishing lifecycle for publications.
 *
 * Owns: Bull queue task creation, scheduled setTimeout tasks, telegram/gRPC
 * publish/unpublish/updatePost calls, post-deletion. Reads publication data
 * via PublicationCrudService, writes back via PublicationDatabaseProvider.
 *
 * Public surface (preserved from PublicationService for cross-service callers
 * — publication.controller, publication.consumer):
 * - createPublishTask / createUpdateTask / createUnpublishTask
 * - publishPublicationById / unpublishPublicationById
 * - addPublicationTask (used by PublicationService.createPublication for
 *   scheduled publish tasks; kept public so the orchestrator can delegate)
 *
 * Private helpers: publishPostAndGetOutput, deletePost, getContentByPublication.
 *
 * Mixed CRUD+publisher methods (createPublication, deletePublicationById,
 * restorePublicationById, updatePublicatedPostByPublicationId) stay in
 * PublicationService which delegates to this service for publishing work.
 */
@Injectable()
export class PublicationPublisherService {
  constructor(
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationCrudService: PublicationCrudService,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramChannelGrpcServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  async createPublishTask(input: {
    id: string;
  }): Promise<PublishPublicationByIdResponse> {
    const { id } = input;
    const job = await this.publicationQueue.add(
      'publish',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 3,
      },
    );
    const startAt = new Date();
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    const publicationJobId =
      await this.publicationJobDatabaseProvider.createJob({
        jobId: job.id.toString(),
        publicationId: id,
        startAt,
        endAt,
      });
    return { success: { id: publicationJobId.id } };
  }

  async createUpdateTask(input: { id: string }): Promise<void> {
    const { id } = input;
    await this.publicationQueue.add(
      'update',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 2,
      },
    );
  }

  async createUnpublishTask(input: { id: string }): Promise<void> {
    const { id } = input;
    await this.publicationQueue.add(
      'unpublish',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 1,
      },
    );
  }

  async publishPublicationById(
    input: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    try {
      const { id } = input;
      const publication = await this.publicationCrudService.getPublicationById({
        id,
      });

      if (publication.postId) {
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED,
        });
      }

      const { plan, startDate, endDate } = publication;
      const channelId = String(publication.channelId);
      const content = await this.getContentByPublication(publication);
      const files = JSON.parse(content) as FileRequestDto[];

      const { postId } = await this.publishPostAndGetOutput({
        channelId,
        files,
      });
      const contentId = String(publication.content?.id);
      const planId = plan.id;
      const status = 'Published' as unknown as PublicationStatus;

      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        channelId,
        postId,
        contentId,
        planId,
        startDate,
        endDate,
        status,
      });

      return { success: { id: postId } };
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async unpublishPublicationById(
    input: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    try {
      const { id } = input;
      const publication = await this.publicationCrudService.getPublicationById({
        id,
      });
      const { postId, content, plan, channelId } = publication;
      if (postId) {
        const deletedPostRes = await this.deletePost({
          postId,
        });
        await this.publicationCrudService.updatePublicationById({
          ...publication,
          contentId: content ? (content.id ? content.id : '') : '',
          planId: plan.id,
          channelId: String(channelId),
          postId: undefined,
          status: 'Created' as unknown as PublicationStatus,
        });
        return {
          success: {
            deletedMessagesAmount: deletedPostRes.deletedMessagesAmount,
          },
        };
      }
      return {
        success: { deletedMessagesAmount: 0 },
      };
    } catch (e) {
      if (e.message.includes('response was null')) {
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
        });
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: e.message,
      });
    }
  }

  async addPublicationTask(opts: {
    id: string;
    date: Date;
    callback: (...args: any) => void;
  }): Promise<void> {
    const { id, date, callback } = opts;
    const now = new Date();
    const milliseconds = now.getMilliseconds() - date.getMilliseconds() + 30000;
    const timeout = setTimeout(callback, milliseconds);
    this.schedulerRegistry.addTimeout(id, timeout);
  }

  private async publishPostAndGetOutput({
    channelId,
    files,
  }: PublishPostInputDto): Promise<SendMessageInChannelByChannelIdSuccessResponse> {
    const { success, error } =
      await this.telegramChannelGrpcServiseProvider.publishPost({
        channelId,
        files,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNIZED');
    }
    return success;
  }

  private async deletePost(
    postInput: DeletePostByIdRequest,
  ): Promise<DeletePostByIdSuccessResponse> {
    const { success, error } =
      await this.telegramChannelGrpcServiseProvider.deletePost({
        ...postInput,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNIZED');
    }
    return success;
  }

  private async getContentByPublication(
    input: GetPublicationByIdOutputDto,
  ): Promise<string> {
    if (input.content) {
      const id = input.content.id;
      const { success, error } = await this.contentService.getContentById({
        id,
      });
      if (!success) {
        if (error) throw new Error(error?.message);
      }
      if (success) {
        return success.raw;
      }
      throw new Error('UNRECOGNIZED');
    }
    throw new Error('UNRECOGNIZED');
  }
}
