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
import type { GetMessageContentByContentIdReturns } from '../../edgeql/queries';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';
import { MessageContentDto } from './dto';
import { getLogger } from '@kvads/common-module';
import { requireOrganizationId } from '../common/require-organization-id';
import { AuditLogService } from '../audit-log';
import { ContentDatabaseProvider } from './providers';
import { nextVersionId, parseContentRaw } from './content.helper';
import type { ContentRawFile } from './content.helper';

type ContentVersionMessage =
  NonNullable<GetMessageContentByContentIdReturns>['messages'][number];

interface ContentVersionRef {
  id: string;
  raw: unknown;
  versionId: string;
  prev: string | null;
  next: string | null;
}

interface ContentFilePayload {
  text: string | null;
  url: string | null;
  prevId: string | null;
}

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
    const organizationId = requireOrganizationId(request);
    const messageContent = parseContentRaw(request.raw);
    const files = this.parseFiles(messageContent.files);
    const success = await this.database.transaction(async (executor) => {
      const content = await this.database.createContent(
        {
          raw: messageContent,
          versionId: '1',
          organizationId,
        },
        executor,
      );
      for (let position = 0; position < files.length; position++) {
        const created = await this.database.createMessageContent(
          {
            contentId: content.id,
            organizationId,
            position,
            prevId: null,
            text: files[position].text,
            url: files[position].url,
          },
          executor,
        );
        if (!created) {
          throw new CmsServiceError({
            code: 'CONTENT_DOES_NOT_EXIST',
            message: `Message content was not attached to content ${content.id}`,
          });
        }
      }
      return content;
    });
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
    const { content, messages } = await this.loadVersion(
      request.id,
      requireOrganizationId(request),
    );
    return {
      success: {
        id: content.id,
        raw: JSON.stringify(this.toMessageContentDtos(messages)),
        versionId: content.versionId,
        prev: content.prev != null ? content.prev : undefined,
        next: content.next != null ? content.next : undefined,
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
    // loadVersion throws CmsServiceError if not found; throws propagate to controller
    const { content: target, messages: targetMessages } =
      await this.loadVersion(id, organizationId);
    const messageContent = parseContentRaw(request.raw);
    const files = this.parseFiles(messageContent.files);
    const bases = this.resolveBases(files, targetMessages);
    // The new version is always appended after the head of the chain, so the
    // chain stays linear even when an older version is updated (rollback).
    const head = await this.loadHead(target, organizationId);

    const newVersionId = nextVersionId(head.versionId);
    const nextContent = await this.database.transaction(async (executor) => {
      const content = await this.database.createContent(
        {
          raw: messageContent,
          versionId: newVersionId,
          organizationId,
          prevContentId: head.id,
        },
        executor,
      );
      for (let position = 0; position < files.length; position++) {
        const file = files[position];
        const base = bases[position];
        if (base && this.isUnchanged(base, file)) {
          // The message did not change: reuse the very same MessageContent row,
          // it is shared by both versions of the content.
          const linked = await this.database.linkMessageContent(
            {
              contentId: content.id,
              messageId: base.id,
              position,
              organizationId,
            },
            executor,
          );
          if (!linked) {
            throw new CmsServiceError({
              code: 'CONTENT_DOES_NOT_EXIST',
              message: `Message ${base.id} was not attached to content ${content.id}`,
            });
          }
          continue;
        }
        // The message changed: create the next generation of it and point it
        // at the row it replaces.
        const created = await this.database.createMessageContent(
          {
            contentId: content.id,
            organizationId,
            position,
            prevId: base?.id ?? null,
            text: file.text,
            url: file.url,
          },
          executor,
        );
        if (!created) {
          throw new CmsServiceError({
            code: 'CONTENT_DOES_NOT_EXIST',
            message: `Message content was not attached to content ${content.id}`,
          });
        }
      }
      await this.database.updateContentById(
        {
          id: head.id,
          organizationId,
          // Keep the stored projection of the head version: the update only
          // rewires the chain, the payload of the head version did not change.
          raw: head.raw,
          prevContentId: head.prev,
          nextContentId: content.id,
        },
        executor,
      );
      return content;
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
        previousVersionId: head.versionId,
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

  /**
   * Loads a content version together with its album.
   *
   * The album is ordered by the `position` link property. The order is stored
   * on the link and not on the message row, because a single row can belong
   * to several versions of the same content.
   */
  private async loadVersion(
    contentId: string,
    organizationId: string,
  ): Promise<{
    content: ContentVersionRef;
    messages: ContentVersionMessage[];
  }> {
    const content = await this.database.getContentById({
      id: contentId,
      organizationId,
    });
    if (!content) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${contentId} not found`,
      });
    }
    const response = await this.database.getMessageContentByContentId({
      contentId,
      organizationId,
    });
    const messages = [...(response?.messages ?? [])].sort(
      (left, right) => (left.position ?? 0) - (right.position ?? 0),
    );
    return {
      content: {
        id: contentId,
        raw: content.raw,
        versionId: content.versionId,
        prev: content.prev,
        next: content.next,
      },
      messages,
    };
  }

  /**
   * Finds the head of the chain the given version belongs to.
   *
   * The chain of the versions is linear (`Content.next` points to the next
   * version), so the head is reached by following the `next` links. The new
   * version is always appended after the head, so updating an older version
   * (a rollback) does not break the chain.
   */
  private async loadHead(
    content: ContentVersionRef,
    organizationId: string,
  ): Promise<ContentVersionRef> {
    let head = content;
    const visited = new Set<string>([content.id]);
    while (head.next) {
      const nextId = head.next;
      if (visited.has(nextId)) break;
      visited.add(nextId);
      const next = await this.database.getContentById({
        id: nextId,
        organizationId,
      });
      if (!next) break;
      head = {
        id: nextId,
        raw: next.raw,
        versionId: next.versionId,
        prev: next.prev,
        next: next.next,
      };
    }
    return head;
  }

  /**
   * Converts the stored rows into the message shape exposed by the API.
   */
  private toMessageContentDtos(
    messages: ContentVersionMessage[],
  ): MessageContentDto[] {
    return messages.map((message) => ({
      id: message.id,
      prev: message.prev ?? '',
      text: message.text ?? '',
      url: message.url ?? '',
    }));
  }

  /**
   * Normalizes the message entries of the `raw` payload.
   */
  private parseFiles(files: ContentRawFile[]): ContentFilePayload[] {
    return files.map((file) => {
      if (typeof file !== 'object' || file === null) {
        throw new CmsServiceError({
          code: 'INVALID_RAW',
          message: 'Every entry of "files" must be an object',
        });
      }
      return {
        text: typeof file.text === 'string' ? file.text : null,
        url: typeof file.url === 'string' ? file.url : null,
        prevId: typeof file.prevId === 'string' ? file.prevId : null,
      };
    });
  }

  /**
   * Maps every file of the payload to the message of the current version it
   * replaces. A `prevId` that does not belong to the current version means
   * the payload was built against another version — such an update is
   * rejected instead of silently creating a new message.
   */
  private resolveBases(
    files: ContentFilePayload[],
    currentMessages: ContentVersionMessage[],
  ): (ContentVersionMessage | undefined)[] {
    const byId = new Map(
      currentMessages.map((message) => [message.id, message]),
    );
    const used = new Set<string>();
    return files.map((file) => {
      if (!file.prevId) return undefined;
      const base = byId.get(file.prevId);
      if (!base) {
        throw new CmsServiceError({
          code: 'CONTENT_CONFLICT',
          message: `Message ${file.prevId} does not belong to the content version being updated`,
        });
      }
      if (used.has(base.id)) {
        throw new CmsServiceError({
          code: 'CONTENT_CONFLICT',
          message: `Message ${file.prevId} is referenced more than once`,
        });
      }
      used.add(base.id);
      return base;
    });
  }

  /**
   * A message is unchanged when both its caption and its file stayed the
   * same — in that case the existing row is shared with the new version.
   */
  private isUnchanged(
    base: ContentVersionMessage,
    file: ContentFilePayload,
  ): boolean {
    return (
      (base.text ?? '') === (file.text ?? '') &&
      (base.url ?? '') === (file.url ?? '')
    );
  }
}
