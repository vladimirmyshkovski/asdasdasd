import { PublicationStatus } from '@kvads/proto/dist/target/cms/cms.interfaces';
import {
  CreatePublicationOutputDto,
  CreatePublicationRequestDto,
  DeletePublicationByIdRequestDto,
  FileRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
  RestorePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/dist/target/cms/publication/dto';
import type {
  DeletePublicationByIdResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  RestorePublicationByIdResponse,
  UnpublishPublicationByIdRequest,
  UnpublishPublicationByIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { PublicationServiceErrorCode } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import type {
  DeletePostByIdRequest,
  DeletePostByIdSuccessResponse,
  FileRequest,
  SendMessageInChannelByChannelIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Queue } from 'bull';
import { EdgeDBError } from 'edgedb';

import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '../../edgeql/queries';
import { ContentService } from '../content';

import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationByIdRequest.dto';
import {
  PublicationDatabaseProvider,
  PublicationJobDatabaseProvider,
} from './provider';
import { TelegramChannelGrpcServiseProvider } from './provider/grcp.channel.provider';
import { handlePublicationServiceError } from './publication.handler';
import { logger } from './publication.logger';
import { PublishPostInputDto } from './dto/publishPost.dto';

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, postId, startDate, endDate } =
      request;
    const { id } = await this.publicationDatabaseProvider.createPublication(
      request,
    );

    if (startDate) {
      const callback = async () => {
        console.log('need to create publication');
        console.log(`${channelId}`);
        await this.publishPublicationById({ id });
      };
      const date = new Date(startDate);
      console.log('date', date);
      this.addPublicationTask({ id, callback, date });

      const now = new Date();
      console.log('now', date);
      const delay = date.getTime() - now.getTime();
      console.log('delay', delay);
      const task = await this.publicationQueue.add(
        'publish',
        { id },
        { delay },
      );
      console.log('task', task);
    }

    if (endDate) {
    }

    if (!startDate && !endDate) {
      await this.publishPublicationById({ id });
    }
    return { id };
  }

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
      const publication = await this.getPublicationById({ id });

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
      const status = 'Published' as unknown as PublicationStatus;

      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        channelId,
        postId,
        contentId: String(publication.content?.id),
        planId: plan.id,
        startDate,
        endDate,
        status,
      });
      return { success: { id: postId } };
    } catch (err) {
      console.log(err);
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
      const publication = await this.getPublicationById({ id });
      const { postId, content, plan, channelId } = publication;
      if (postId) {
        const deletedPostRes = await this.deletePost({
          postId,
        });
        await this.updatePublicationById({
          ...publication,
          contentId: String(content),
          planId: String(plan),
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

  private async publishPostAndGetOutput({
    channelId,
    files,
  }: PublishPostInputDto): Promise<SendMessageInChannelByChannelIdSuccessResponse> {
    const { success, error } =
      await this.telegramChannelGrcpServiseProvider.publishPost({
        channelId,
        files,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNISED');
    }
    return success;
  }

  async getContentByPublication(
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
      throw new Error('UNRECOGNISED');
    }
    throw new Error('UNRECOGNISED');
  }

  private async addPublicationTask(opts: {
    id: string;
    date: Date;
    callback: (...args: any) => void;
  }) {
    const { id, date, callback } = opts;
    const now = new Date();
    const milliseconds = now.getMilliseconds() - date.getMilliseconds() + 30000;
    const timeout = setTimeout(callback, milliseconds);
    this.schedulerRegistry.addTimeout(id, timeout);
  }

  async getPublicationById(
    request: GetPublicationByIdInputDto,
  ): Promise<GetPublicationByIdOutputDto> {
    const publication =
      await this.publicationDatabaseProvider.getPublicationById(request);

    if (!publication) throw new Error('getPublicationById::response was null');
    return {
      ...publication,
    };
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    const publications =
      await this.publicationDatabaseProvider.getPublicationsByPlanChannelId({
        ...request,
        offset: Number(request.offset),
        limit: Number(request.limit),
      });

    const success = {
      publications,
    } as GetPublicationsByPlanChannelIdSuccessResponseDto;
    if (publications) {
      return {
        success,
      };
    }
    return handlePublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByPlanId(
      request,
    );
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
  ): Promise<GetPublicationsByChannelIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByChannelId(
      request,
    );
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    try {
      const { id, contentId, channelId, planId, postId, startDate, endDate } =
        request;
      const publication = await this.getPublicationById({ id });
      if (
        publication.postId &&
        postId &&
        publication.content &&
        publication.content.id !== contentId
      ) {
        const oldContent = this.contentService.handleGetContentErrors(
          await this.contentService.getContentById({
            id: publication.content.id,
          }),
        );
        const newContent = this.contentService.handleGetContentErrors(
          await this.contentService.getContentById({
            id: contentId,
          }),
        );

        await this.telegramChannelGrcpServiseProvider.updatePost({
          postId: postId,
          oldContent: { files: JSON.parse(oldContent.raw) as FileRequest[] },
          newContent: { files: JSON.parse(newContent.raw) as FileRequest[] },
        });
      }
      const status = request.status as unknown as PublicationStatus;
      const response =
        await this.publicationDatabaseProvider.updatePublicationById({
          id,
          contentId,
          planId,
          status,
          postId: publication.postId ? publication.postId : undefined,
          channelId: String(channelId),
          startDate: String(startDate),
          endDate: String(endDate),
        });
      if (response) return { success: { id: response.id } };
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    try {
      const { id } = request;
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id,
        });
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      await this.unpublishPublicationById(request);

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) return { success };
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
      });
    } catch (err) {
      console.log(err);
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  private async deletePost(
    postInput: DeletePostByIdRequest,
  ): Promise<DeletePostByIdSuccessResponse> {
    const { success, error } =
      await this.telegramChannelGrcpServiseProvider.deletePost({
        ...postInput,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNISED');
    }
    return success;
  }

  async restorePublicationById(
    request: RestorePublicationByIdRequestDto,
  ): Promise<RestorePublicationByIdResponse> {
    try {
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id: request.id,
        });
      if (result && !result.isDeleted) throw new Error('IS_NOT_DELETED');

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) {
        await this.publishPublicationById({ id: request.id });
        return { success };
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
      });
    } catch (err) {
      if (err instanceof EdgeDBError) {
        console.error('EdgedDB Error in RestorePublicationById:', err.name);
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }
}
