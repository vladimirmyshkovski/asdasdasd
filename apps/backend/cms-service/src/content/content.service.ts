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
import { ContentDatabaseProvider } from './providers';

/**
 * One message of a content version, as it arrives in the `raw` payload.
 *
 * `prevId` points to the MessageContent row this message replaces. It must
 * belong to the version that is being updated, otherwise the payload is
 * stale and the update is rejected with a conflict.
 */
interface ContentFilePayload {
  text?: string | null;
  url?: string | null;
  prevId?: string | null;
}

interface ContentVersionMessage {
  id: string;
  prev: string | null;
  text: string | null;
  url: string | null;
  position: number | null;
}

@Injectable()
export class ContentService {
  // eslint-disable-next-line prettier/prettier

  private readonly logger = getLogger('ContentService');
  constructor(
    private readonly database: ContentDatabaseProvider,
    private readonly emitter: EventEmitter2,
  ) {}

  async createContent(
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    const { raw } = request;
    const files = this.parseFiles(raw);
    const success = await this.database.transaction(async (executor) => {
      const content = await this.database.createContent(
        {
          raw,
          versionId: '1',
        },
        executor,
      );
      for (let position = 0; position < files.length; position++) {
        const created = await this.database.createMessageContent(
          {
            contentId: content.id,
            position,
            prevId: null,
            text: files[position].text ?? null,
            url: files[position].url ?? null,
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
    return { success };
  }

  async getContentById(
    request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    const { content, messages } = await this.loadVersion(request.id);
    const raw = JSON.stringify(this.toMessageContentDtos(messages));
    return {
      success: {
        id: request.id,
        raw,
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
      if (contentResponse.error)
        throw new Error('handleGetContentErrors::CONTENT_DOES_NOT_EXIST');
      else throw new Error('handleGetContentErrors::UNRECOGNIZED');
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
      ...request,
      offset: toNumber(request.offset),
      limit: toNumber(request.limit),
    });
    return {
      success: {
        contents: (contents || []).map((c) => ({
          raw: (c.raw as string) ?? '',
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
    // loadVersion throws CmsServiceError if not found; throws propagate to controller
    const { content: target, messages: targetMessages } =
      await this.loadVersion(id);
    const files = this.parseFiles(request.raw);
    const bases = this.resolveBases(files, targetMessages);
    // The new version is always appended after the head of the chain, so the
    // chain stays linear even when an older version is updated (rollback).
    const head = await this.loadHead(target);

    const newVersionId = (Number(head.versionId) + 1).toString();
    const nextContent = await this.database.transaction(async (executor) => {
      const content = await this.database.createContent(
        {
          raw: request.raw,
          versionId: newVersionId,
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
            position,
            prevId: base?.id ?? null,
            text: file.text ?? null,
            url: file.url ?? null,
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
          raw: {},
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
    return { success: nextContent };
  }

  async deleteContentById(
    request: DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    const id = request.id as string;
    const result = await this.database.isContentDeletedById({
      id,
    });
    if (!result || result.isDeleted) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${id} does not exist or already deleted`,
      });
    }

    const success = await this.database.switchIsDeletedContentById({
      id,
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
    return { success };
  }

  async restoreContentById(
    request: RestoreContentByIdRequestDto,
  ): Promise<RestoreContentByIdResponseDto> {
    const result = await this.database.isContentDeletedById({
      id: request.id,
    });
    if (result && !result.isDeleted) {
      throw new CmsServiceError({
        code: 'IS_NOT_DELETED',
        message: `Content ${request.id} is not deleted`,
      });
    }

    const success = await this.database.switchIsDeletedContentById(request);
    if (!success) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${request.id} not found`,
      });
    }
    return { success };
  }

  /**
   * Loads a content version together with its album.
   *
   * The album is ordered by the `position` link property. The order is stored
   * on the link and not on the message row, because a single row can belong
   * to several versions of the same content.
   */
  private async loadVersion(contentId: string): Promise<{
    content: {
      id: string;
      versionId: string;
      prev: string | null;
      next: string | null;
    };
    messages: ContentVersionMessage[];
  }> {
    const content = await this.database.getContentById({ id: contentId });
    if (!content) {
      throw new CmsServiceError({
        code: 'CONTENT_DOES_NOT_EXIST',
        message: `Content ${contentId} not found`,
      });
    }
    const response = await this.database.getMessageContentByContentId({
      contentId,
    });
    const messages = [...(response?.messages ?? [])].sort(
      (left, right) => (left.position ?? 0) - (right.position ?? 0),
    );
    return {
      content: {
        id: contentId,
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
  private async loadHead(content: {
    id: string;
    versionId: string;
    prev: string | null;
    next: string | null;
  }): Promise<{
    id: string;
    versionId: string;
    prev: string | null;
    next: string | null;
  }> {
    let head = content;
    const visited = new Set<string>([content.id]);
    while (head.next) {
      const nextId = head.next;
      if (visited.has(nextId)) break;
      visited.add(nextId);
      const next = await this.database.getContentById({ id: nextId });
      if (!next) break;
      head = {
        id: nextId,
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
   * Extracts the ordered list of messages out of the `raw` payload.
   */
  private parseFiles(raw: string): ContentFilePayload[] {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new CmsServiceError({
        code: 'INVALID_RAW',
        message: 'Content payload is not a valid JSON document',
      });
    }
    if (typeof parsed !== 'object' || parsed === null) {
      throw new CmsServiceError({
        code: 'INVALID_RAW',
        message: 'Content payload must be an object',
      });
    }
    const files = (parsed as { files?: unknown }).files;
    if (!Array.isArray(files)) {
      throw new CmsServiceError({
        code: 'INVALID_RAW',
        message: 'Content payload field "files" must be an array',
      });
    }
    return files.map((file) => {
      if (typeof file !== 'object' || file === null) {
        throw new CmsServiceError({
          code: 'INVALID_RAW',
          message: 'Every entry of "files" must be an object',
        });
      }
      const entry = file as {
        text?: unknown;
        url?: unknown;
        prevId?: unknown;
      };
      return {
        text: typeof entry.text === 'string' ? entry.text : null,
        url: typeof entry.url === 'string' ? entry.url : null,
        prevId: typeof entry.prevId === 'string' ? entry.prevId : null,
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
