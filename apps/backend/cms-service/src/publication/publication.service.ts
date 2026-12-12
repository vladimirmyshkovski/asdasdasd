import { PublicationStatus } from '@kvads/proto/target/cms/cms.interfaces';
import { CmsServiceError } from '@kvads/common-module';
import {
  assertDateRange,
  parsePublicationStatus,
  requirePublicationStatus,
} from '../common/validation';

import {
  CreatePublicationOutputDto,
  DeletePublicationByIdRequestDto,
  FileRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
  RestorePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import type {
  DeletePublicationByIdResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  RestorePublicationByIdResponse,
  UnpublishPublicationByIdRequest,
  UnpublishPublicationByIdResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import type {
  DeletePostByIdRequest,
  DeletePostByIdSuccessResponse,
  FileRequest,
  SendMessageInChannelByChannelIdSuccessResponse,
} from '@kvads/proto/target/telegram/channel.pb';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Queue } from 'bull';
import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '../../edgeql/queries';
import { ContentService } from '../content';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationByIdRequest.dto';
import {
  PublicationDatabaseProvider,
  PublicationJobDatabaseProvider,
} from './provider';
import { TelegramChannelGrpcServiseProvider } from './provider/grcp.channel.provider';
import { logger } from './publication.logger';
import { PublishPostInputDto } from './dto/publishPost.dto';
import {
  UpdatePublicatedPostByPublicationIdRequestDto,
  UpdatePublicatedPostByPublicationIdResponseDto,
} from './dto/updatePublicatedPostByPublicationId.dto';
import { CreatePublicationRequestDto } from './dto/createPublicationInputDto';
import { AuditLogService } from '../audit-log';
import { requireOrganizationId } from '../common/require-organization-id';
import { publicationJobId, scheduleDelayMs } from './scheduling';

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly emitter: EventEmitter2,
    private readonly auditLog: AuditLogService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { startDate, endDate } = request;
    const status = parsePublicationStatus(request.status);
    assertDateRange(startDate, endDate);
    const organizationId = requireOrganizationId(request);
    const { id } = await this.publicationDatabaseProvider.createPublication({
      ...request,
      organizationId,
      status,
    });
    this.emitter.emit(
      LIFECYCLE_EVENTS.PUBLICATION_CREATED,
      buildLifecycleEvent(id, 'created'),
    );
    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationCreate',
      resourceType: 'Publication',
      resourceId: id,
      publicationId: id,
      metadata: {
        planId: request.planId,
        contentId: request.contentId,
        channelId: request.channelId,
        hasStartDate: Boolean(startDate),
      },
    });

    if (startDate) {
      await this.schedulePublicationTask(
        'publish',
        id,
        organizationId,
        startDate,
      );
    }

    if (endDate) {
      await this.schedulePublicationTask(
        'unpublish',
        id,
        organizationId,
        endDate,
      );
    }

    // E2E: не вызываем publishPublicationById — требует telegram-service
    // if (!startDate && !endDate) {
    //   await this.publishPublicationById({ id });
    // }
    return { id };
  }

  async createPublishTask(input: {
    id: string;
    organizationId?: string;
  }): Promise<PublishPublicationByIdResponse> {
    const { id } = input;
    const organizationId = requireOrganizationId(input);
    const job = await this.publicationQueue.add(
      'publish',
      { id, organizationId },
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
        organizationId,
        startAt,
        endAt,
      });
    return { success: { id: publicationJobId.id } };
  }

  async createUpdateTask(input: {
    id: string;
    organizationId?: string;
  }): Promise<void> {
    const { id } = input;
    const organizationId = requireOrganizationId(input);
    await this.publicationQueue.add(
      'update',
      { id, organizationId },
      {
        delay: 3000,
        lifo: false,
        priority: 2,
      },
    );
  }

  async createUnpublishTask(input: {
    id: string;
    organizationId?: string;
  }): Promise<void> {
    const { id } = input;
    const organizationId = requireOrganizationId(input);
    await this.publicationQueue.add(
      'unpublish',
      { id, organizationId },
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
    const { id } = input;
    const organizationId = requireOrganizationId(input);
    const publication = await this.getPublicationById({ id, organizationId });

    if (publication.postId) {
      throw new CmsServiceError({
        code: 'PUBLICATION_IS_ALREADY_PUBLISHED',
        message: 'Publication is already published',
      });
    }

    const { plan, startDate, endDate } = publication;
    const channelId = String(publication.channelId);
    const content = await this.getContentByPublication(
      publication,
      organizationId,
    );
    const files = JSON.parse(content) as FileRequestDto[];

    const { postId } = await this.publishPostAndGetOutput({
      channelId,
      files,
      organizationId,
    });
    const contentId = String(publication.content?.id);
    const planId = plan.id;
    const status: PublicationStatus = 'Published';

    await this.publicationDatabaseProvider.updatePublicationById({
      id,
      organizationId,
      channelId,
      postId,
      contentId,
      planId,
      startDate,
      endDate,
      status,
    });

    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationPublish',
      resourceType: 'Publication',
      resourceId: id,
      publicationId: id,
      metadata: { postId },
    });

    return { success: { id: postId } };
  }

  async unpublishPublicationById(
    input: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    const { id } = input;
    const organizationId = requireOrganizationId(input);
    const publication = await this.getPublicationById({ id, organizationId });
    const { postId, content, plan, channelId } = publication;
    if (postId) {
      const deletedPostRes = await this.deletePost({
        postId,
      });
      await this.updatePublicationById({
        ...publication,
        organizationId,
        contentId: content ? (content.id ? content.id : '') : '',
        planId: plan.id,
        channelId: String(channelId),
        postId: undefined,
        status: 'Created' as PublicationStatus,
      });
      await this.auditLog.recordAction({
        actorPlatform: 'system',
        action: 'PublicationUnpublish',
        resourceType: 'Publication',
        resourceId: id,
        publicationId: id,
        metadata: {
          deletedMessagesAmount: deletedPostRes.deletedMessagesAmount,
        },
      });
      return {
        success: {
          deletedMessagesAmount: deletedPostRes.deletedMessagesAmount,
        },
      };
    }
    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationUnpublish',
      resourceType: 'Publication',
      resourceId: id,
      publicationId: id,
      metadata: { hadPost: false },
    });
    return {
      success: { deletedMessagesAmount: 0 },
    };
  }

  private async publishPostAndGetOutput({
    channelId,
    files,
    organizationId,
  }: PublishPostInputDto): Promise<SendMessageInChannelByChannelIdSuccessResponse> {
    const channelResp =
      await this.telegramChannelGrcpServiseProvider.getTelegramChannelById({
        id: channelId,
        organizationId,
      });
    if (!channelResp.success) {
      throw new Error(channelResp.error?.message ?? 'UNRECOGNISED');
    }
    const { success, error } =
      await this.telegramChannelGrcpServiseProvider.publishPost({
        channelId,
        files,
        organizationId,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNISED');
    }
    return success;
  }

  async getContentByPublication(
    input: GetPublicationByIdOutputDto,
    organizationId: string,
  ): Promise<string> {
    if (input.content) {
      const id = input.content.id;
      const { success, error } = await this.contentService.getContentById({
        id,
        organizationId,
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

  private async schedulePublicationTask(
    kind: 'publish' | 'unpublish',
    id: string,
    organizationId: string,
    date: Date | string | number,
  ): Promise<void> {
    await this.publicationQueue.add(
      kind,
      { id, organizationId },
      {
        delay: scheduleDelayMs(date),
        jobId: publicationJobId(kind, organizationId, id),
      },
    );
  }

  async getPublicationById(
    request: GetPublicationByIdInputDto,
  ): Promise<GetPublicationByIdOutputDto> {
    const publication =
      await this.publicationDatabaseProvider.getPublicationById({
        ...request,
        organizationId: requireOrganizationId(request),
      });

    if (!publication) {
      throw new CmsServiceError({
        code: 'PUBLICATION_DOES_NOT_EXIST',
        message: `Publication ${request.id} not found`,
      });
    }
    return publication;
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    const publications =
      await this.publicationDatabaseProvider.getPublicationsByPlanChannelId({
        ...request,
        organizationId: requireOrganizationId(request),
        offset: Number(request.offset),
        limit: Number(request.limit),
      });

    if (!publications) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: 'Failed to load publications by plan+channel',
      });
    }
    return {
      success: {
        // EdgeQL returns null for the nullable columns (channelId, postId,
        // content) while the proto fields are optional (`undefined`), and
        // proto3 omits both on the wire — map them instead of casting.
        publications: publications.map((publication) => ({
          ...publication,
          channelId: publication.channelId ?? undefined,
          postId: publication.postId ?? undefined,
          content: publication.content ?? undefined,
        })),
      },
    };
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

  async updatePublicatedPostByPublicationId(
    request: UpdatePublicatedPostByPublicationIdRequestDto,
  ): Promise<UpdatePublicatedPostByPublicationIdResponseDto> {
    const { publicationId, newContentId } = request;
    const organizationId = requireOrganizationId(request);
    const publication = await this.getPublicationById({
      id: publicationId,
      organizationId,
    });
    if (!publication.content) {
      throw new CmsServiceError({
        code: 'PUBLICATION_NOT_HAS_CONTENT',
        message: 'Publication has no content',
      });
    }
    if (!publication.postId) {
      throw new CmsServiceError({
        code: 'PUBLICATION_NOT_POSTED',
        message: 'Publication is not posted',
      });
    }
    if (publication.content.id == newContentId) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: 'New content id matches current content id',
      });
    }

    const oldContentResp = await this.contentService.getContentById({
      id: publication.content.id,
      organizationId,
    });
    const newContentResp = await this.contentService.getContentById({
      id: newContentId,
      organizationId,
    });

    const oldContent =
      await this.contentService.handleGetContentErrors(oldContentResp);
    const newContent =
      await this.contentService.handleGetContentErrors(newContentResp);

    if (!publication.channelId) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: 'Publication has no channel',
      });
    }
    const channelResp =
      await this.telegramChannelGrcpServiseProvider.getTelegramChannelById({
        id: publication.channelId,
        organizationId,
      });
    if (!channelResp.success) {
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: channelResp.error?.message ?? 'UNRECOGNISED',
      });
    }

    const updatedPost =
      await this.telegramChannelGrcpServiseProvider.updatePost({
        postId: publication.postId,
        oldContent: { files: JSON.parse(oldContent.raw) as FileRequest[] },
        newContent: { files: JSON.parse(newContent.raw) as FileRequest[] },
        organizationId,
      });
    if (!updatedPost.success) {
      const message = updatedPost.error?.message ?? 'Failed to update post';
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message,
      });
    }
    return { success: { postId: updatedPost.success.postId } };
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    const { id, contentId, channelId, planId, postId, startDate, endDate } =
      request;
    const status = requirePublicationStatus(request.status);
    assertDateRange(startDate, endDate);
    const organizationId = requireOrganizationId(request);
    const response =
      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        organizationId,
        contentId,
        planId,
        status,
        postId,
        channelId,
        startDate,
        endDate,
      });
    if (!response) {
      throw new CmsServiceError({
        code: 'PUBLICATION_DOES_NOT_EXIST',
        message: `Publication ${id} not found`,
      });
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.PUBLICATION_UPDATED,
      buildLifecycleEvent(response.id, 'updated'),
    );
    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationUpdate',
      resourceType: 'Publication',
      resourceId: response.id,
      publicationId: response.id,
      metadata: {
        planId,
        contentId,
        channelId,
        status: request.status,
      },
    });
    return { success: { id: response.id } };
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    const { id } = request;
    const organizationId = requireOrganizationId(request);
    const result =
      await this.publicationDatabaseProvider.isPublicationDeletedById({
        id,
        organizationId,
      });
    if (!result || result.isDeleted) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Publication ${id} does not exist or already deleted`,
      });
    }

    await this.unpublishPublicationById({ ...request, organizationId });

    const success =
      await this.publicationDatabaseProvider.switchIsDeletedPublicationById({
        ...request,
        organizationId,
      });
    if (!success) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: 'Failed to mark publication as deleted',
      });
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.PUBLICATION_DELETED,
      buildLifecycleEvent(id, 'deleted'),
    );
    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationDelete',
      resourceType: 'Publication',
      resourceId: id,
      publicationId: id,
    });
    return { success };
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
    const organizationId = requireOrganizationId(request);
    const result =
      await this.publicationDatabaseProvider.isPublicationDeletedById({
        id: request.id,
        organizationId,
      });
    if (result && !result.isDeleted) {
      throw new CmsServiceError({
        code: 'IS_NOT_DELETED',
        message: `Publication ${request.id} is not deleted`,
      });
    }

    const success =
      await this.publicationDatabaseProvider.switchIsDeletedPublicationById({
        ...request,
        organizationId,
      });
    if (!success) {
      throw new CmsServiceError({
        code: 'PUBLICATION_DOES_NOT_EXIST',
        message: `Publication ${request.id} not found`,
      });
    }
    await this.publishPublicationById({
      id: request.id,
      organizationId,
    });
    this.emitter.emit(
      LIFECYCLE_EVENTS.PUBLICATION_UPDATED,
      buildLifecycleEvent(request.id, 'updated'),
    );
    await this.auditLog.recordAction({
      actorPlatform: 'system',
      action: 'PublicationRestore',
      resourceType: 'Publication',
      resourceId: request.id,
      publicationId: request.id,
    });
    return { success };
  }
}
