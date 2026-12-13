import { CmsServiceError } from '@kvads/common-module';
import {
  assertDateRange,
  parsePublicationStatus,
  requirePublicationStatus,
} from '../common/validation';

import {
  CreatePublicationOutputDto,
  DeletePublicationByIdRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  RestorePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import type {
  DeletePublicationByIdResponse,
  RestorePublicationByIdResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import type { FileRequest } from '@kvads/proto/target/telegram/channel.pb';
/**
 * EdgeQL can only expose the concrete type through a `__type__` shape, so the
 * orders arrive with `__type__: { name }` and no flat discriminator. Collapse
 * it to `kind` (Emojis / Joins / Views) for the proto and GraphQL layers.
 */
export function withOrderKind<
  T extends { orders: { __type__: { name: string } }[] },
>(publication: T) {
  return {
    ...publication,
    orders: publication.orders.map(({ __type__, ...order }) => ({
      ...order,
      kind: __type__.name
        .split('::')
        .pop()
        ?.replace(/^Publication|Order$/g, ''),
    })),
  };
}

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
import { PublicationDatabaseProvider } from './provider';
import { TelegramChannelGrpcServiseProvider } from './provider/grcp.channel.provider';
import { logger } from './publication.logger';
import { PublicationPublisherService } from './publisher/publication.publisher.service';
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
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly emitter: EventEmitter2,
    private readonly auditLog: AuditLogService,
    private readonly publisher: PublicationPublisherService,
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
    return withOrderKind(publication) as GetPublicationByIdOutputDto;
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

    await this.publisher.unpublishPublicationById({
      ...request,
      organizationId,
    });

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
    await this.publisher.publishPublicationById({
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
