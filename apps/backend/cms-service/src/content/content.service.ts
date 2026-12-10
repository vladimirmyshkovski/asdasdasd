import { EventEmitter2 } from '@nestjs/event-emitter';
import { CmsServiceError } from '@kvads/common-module';
import { Injectable } from '@nestjs/common';

import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  GetContentsRequestDto,
  GetContentsResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@kvads/proto/target/cms/content/dto';
import {
  GetContentByIdResponseDto,
  GetContentByIdSuccessResponseDto,
} from './dto/getContentById.dto';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';
import { MessageContentDto } from './dto';
import { getLogger } from '@kvads/common-module';
import { requireOrganizationId } from '../common/require-organization-id';
import { AuditLogService } from '../audit-log';
import { ContentDatabaseProvider } from './providers';
import { nextVersionId, parseContentRaw } from './content.helper';

@Injectable()
export class ContentService {
  // eslint-disable-next-line prettier/prettier

  private readonly logger = getLogger('ContentService');
  constructor(
    private readonly database: ContentDatabaseProvider,
    private readonly emitter: EventEmitter2,
    private readonly auditLog: AuditLogService,
  ) {}

  async createContent(
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    const { raw } = request;
    const organizationId = requireOrganizationId(request);
    const messageContent = parseContentRaw(raw);
    const success = await this.database.createContent({
      raw: messageContent,
      versionId: '1',
      organizationId,
    });
    if (!success) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: 'Content create returned empty result',
      });
    }
    for (let i = 0; i < messageContent.files.length; i++) {
      await this.database.createMessageContent({
        contentId: success.id,
        organizationId,
        prevId: messageContent.prevId,
        text: messageContent.files[i].text,
        url: messageContent.files[i].url,
      });
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.CONTENT_CREATED,
      buildLifecycleEvent(success.id, 'created'),
    );
    await this.auditLog.recordAction({
      action: 'ContentCreate',
      resourceType: 'Content',
      resourceId: success.id,
      metadata: { organizationId },
    });
    return { success };
  }

  async getContentById(
    request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    const organizationId = requireOrganizationId(request);
    const success = await this.database.getContentById({
      id: request.id,
      organizationId,
    });
    if (!success) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${request.id} not found`,
      });
    }
    // getContentById exposes the derived MessageContent rows (the shape
    // publication.service and the frontend already consume); the canonical
    // JSON lives in `Content.raw` and is returned by `getContents`.
    const messages: MessageContentDto[] = [];
    const resp = await this.database.getMessageContentByContentId({
      contentId: request.id,
      organizationId,
    });
    for (const message of resp) {
      messages.push(message as MessageContentDto);
    }
    return {
      success: {
        id: request.id,
        raw: JSON.stringify(messages),
        versionId: success.versionId,
        prev: success.prev != null ? success.prev : undefined,
        next: success.next != null ? success.next : undefined,
      },
    };
  }

  handleGetContentErrors(
    contentResponse: GetContentByIdResponseDto,
  ): GetContentByIdSuccessResponseDto {
    if (!contentResponse.success) {
      if (contentResponse.error) {
        throw new CmsServiceError({
          code: 'CONTENT_DOES_NOT_EXIST',
          message: contentResponse.error.message ?? 'Content not found',
        });
      }
      throw new CmsServiceError({
        code: 'UNRECOGNIZED',
        message: 'Content lookup failed',
      });
    }
    return contentResponse.success;
  }

  async getContents(
    request: GetContentsRequestDto,
  ): Promise<GetContentsResponseDto> {
    // Same Long→Number conversion as PlanService.getPlans — gRPC ts-proto emits
    // int64 as Long objects; Gel's Int64Codec rejects them with
    // "a number was expected, got '0'".
    const toNumber = (v: unknown): number | undefined => {
      if (v == null) return undefined;
      if (typeof v === 'number') return v;
      if (typeof v === 'string') return Number(v);
      if (
        typeof v === 'object' &&
        'toNumber' in v &&
        typeof (v as { toNumber: () => number }).toNumber === 'function'
      ) {
        return (v as { toNumber: () => number }).toNumber();
      }
      return Number(v);
    };
    const contents = await this.database.getContents({
      organizationId: requireOrganizationId(request),
      offset: toNumber(request.offset),
      limit: toNumber(request.limit),
    });
    return {
      success: {
        contents: (contents || []).map((c) => ({
          raw: JSON.stringify(c.raw ?? {}),
          versionId: c.versionId,
          prev: c.prev != null ? c.prev : undefined,
          next: c.next != null ? c.next : undefined,
        })),
      },
    };
  }

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    // DTO has `id?: string` so empty-body validation passes; the controller
    // merges the path param into the request before this method runs.
    const id = request.id as string;
    const organizationId = requireOrganizationId(request);
    // getContentById throws CmsServiceError if not found; throws propagate to controller
    const prevContent = await this.getContentById({ id, organizationId });
    if (!prevContent.success) {
      // Unreachable at runtime: getContentById throws on missing content.
      // Narrowing for TypeScript after the await.
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${id} not found`,
      });
    }
    const messageContent = parseContentRaw(request.raw);
    const newVersionId = nextVersionId(prevContent.success.versionId);
    const nextContent = await this.database.createContent({
      raw: messageContent,
      versionId: newVersionId,
      organizationId,
      prevContentId: prevContent.success.id,
    });

    if (!nextContent) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: 'Content create returned empty result',
      });
    }
    for (let i = 0; i < messageContent.files.length; i++) {
      await this.database.createMessageContent({
        contentId: nextContent.id,
        organizationId,
        prevId: messageContent.files[i].prevId,
        text: messageContent.files[i].text,
        url: messageContent.files[i].url,
      });
    }
    await this.database.updateContentById({
      id: prevContent.success.id,
      organizationId,
      raw: {},
      prevContentId: prevContent.success.prev,
      nextContentId: nextContent.id,
    });
    this.emitter.emit(
      LIFECYCLE_EVENTS.CONTENT_UPDATED,
      buildLifecycleEvent(id, 'updated'),
    );
    await this.auditLog.recordAction({
      action: 'ContentUpdate',
      resourceType: 'Content',
      resourceId: nextContent.id,
      metadata: {
        organizationId,
        previousVersionId: prevContent.success.versionId,
      },
    });
    return { success: nextContent };
  }

  async deleteContentById(
    request: DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    const id = request.id as string;
    const organizationId = requireOrganizationId(request);
    const result = await this.database.isContentDeletedById({
      id,
      organizationId,
    });
    if (!result || result.isDeleted) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${id} does not exist or already deleted`,
      });
    }

    const success = await this.database.switchIsDeletedContentById({
      id,
      organizationId,
      isDeleted: true,
    });
    if (!success) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${id} not found`,
      });
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.CONTENT_DELETED,
      buildLifecycleEvent(id, 'deleted'),
    );
    await this.auditLog.recordAction({
      action: 'ContentDelete',
      resourceType: 'Content',
      resourceId: id,
      metadata: { organizationId },
    });
    return { success };
  }

  async restoreContentById(
    request: RestoreContentByIdRequestDto,
  ): Promise<RestoreContentByIdResponseDto> {
    const organizationId = requireOrganizationId(request);
    const result = await this.database.isContentDeletedById({
      id: request.id,
      organizationId,
    });
    if (result && !result.isDeleted) {
      throw new CmsServiceError({
        code: 'IS_NOT_DELETED',
        message: `Content ${request.id} is not deleted`,
      });
    }

    const success = await this.database.switchIsDeletedContentById({
      ...request,
      organizationId,
    });
    if (!success) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${request.id} not found`,
      });
    }
    await this.auditLog.recordAction({
      action: 'ContentUpdate',
      resourceType: 'Content',
      resourceId: request.id,
      metadata: { organizationId, restored: true },
    });
    return { success };
  }
}
