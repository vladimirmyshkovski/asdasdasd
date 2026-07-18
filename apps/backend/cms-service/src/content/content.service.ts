import { EventEmitter2 } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';
import { ContentServiceErrorCode } from '@kvads/proto/target/cms/content/content.pb';
import { ContentDatabaseProvider } from './providers';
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
import { handleContentServiceError } from './content.helper';

// @Logger()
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
    try {
      const raw = request.raw;
      const success = await this.database.createContent({
        raw,
        versionId: '1',
      });
      const messageContent = JSON.parse(raw) as {
        prevId: null;
        files: { text: string; url: string }[];
      };
      for (let i = 0; i < messageContent.files.length; i++) {
        await this.database.createMessageContent({
          contentId: success.id,
          prevId: messageContent.prevId,
          text: messageContent.files[i].text,
          url: messageContent.files[i].url,
        });
      }
      if (success) {
        this.emitter.emit(
          LIFECYCLE_EVENTS.CONTENT_CREATED,
          buildLifecycleEvent(success.id, 'created'),
        );
        return { success };
      }
      return handleContentServiceError({
        code: ContentServiceErrorCode.UNRECOGNIZED,
      });
    } catch (err) {
      return handleContentServiceError(err);
    }
  }

  async getContentById(
    request: GetContentByIdRequestDto,
  ): Promise<GetContentByIdResponseDto> {
    try {
      const success = await this.database.getContentById(request);
      if (success) {
        const messages: MessageContentDto[] = [];
        const resp = await this.database.getMessageContentByContentId({
          contentId: request.id,
        });
        for (const message of resp) {
          messages.push(message as MessageContentDto);
        }
        const raw = JSON.stringify(messages);
        return {
          success: {
            id: request.id,
            raw,
            versionId: success.versionId,
            prev: success.prev != null ? success.prev : undefined,
            next: success.next != null ? success.next : undefined,
          },
        };
      }
      return handleContentServiceError({
        code: ContentServiceErrorCode.UNRECOGNIZED,
      });
    } catch (err) {
      return handleContentServiceError(err);
    }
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
    try {
      const contents = await this.database.getContents(request);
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
    } catch (err) {
      return handleContentServiceError(err);
    }
  }

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    try {
      //request.raw = JSON.parse(request.raw);
      const prevContent = await this.getContentById({ id: request.id });
      if (!prevContent.success) {
        if (prevContent.error) {
          return handleContentServiceError({
            code: prevContent.error.code,
          });
        }
        return handleContentServiceError({
          code: ContentServiceErrorCode.UNRECOGNIZED,
        });
      }
      const newVersionId = (
        Number(prevContent.success.versionId) + 1
      ).toString();
      const nextContent = await this.database.createContent({
        raw: request.raw,
        versionId: newVersionId,
        prevContentId: prevContent.success.id,
      });

      if (nextContent) {
        const messageContent = JSON.parse(request.raw) as {
          files: { text: string; url: string; prevId: string }[];
        };
        for (let i = 0; i < messageContent.files.length; i++) {
          await this.database.createMessageContent({
            contentId: nextContent.id,
            prevId: messageContent.files[i].prevId,
            text: messageContent.files[i].text,
            url: messageContent.files[i].url,
          });
        }
        await this.database.updateContentById({
          id: prevContent.success.id,
          raw: {},
          prevContentId: prevContent.success.prev,
          nextContentId: nextContent.id,
        });
        this.emitter.emit(
          LIFECYCLE_EVENTS.CONTENT_UPDATED,
          buildLifecycleEvent(request.id, 'updated'),
        );
        return { success: nextContent };
      }
      return handleContentServiceError({
        code: ContentServiceErrorCode.UNRECOGNIZED,
      });
    } catch (err) {
      return handleContentServiceError(err);
    }
  }

  async deleteContentById(
    request: DeleteContentByIdRequestDto,
  ): Promise<DeleteContentByIdResponseDto> {
    try {
      const result = await this.database.isContentDeletedById({
        id: request.id,
      });
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      const success = await this.database.switchIsDeletedContentById(request);
      if (success) {
        this.emitter.emit(
          LIFECYCLE_EVENTS.CONTENT_DELETED,
          buildLifecycleEvent(request.id, 'deleted'),
        );
        return { success };
      }
      return handleContentServiceError({
        code: ContentServiceErrorCode.DOES_NOT_EXIST,
      });
    } catch (err) {
      return handleContentServiceError(err);
    }
  }

  async restoreContentById(
    request: RestoreContentByIdRequestDto,
  ): Promise<RestoreContentByIdResponseDto> {
    try {
      const result = await this.database.isContentDeletedById({
        id: request.id,
      });
      if (result && !result.isDeleted) throw new Error('IS_NOT_DELETED');

      const success = await this.database.switchIsDeletedContentById(request);
      if (success) return { success };
      return handleContentServiceError({
        code: ContentServiceErrorCode.DOES_NOT_EXIST,
      });
    } catch (err) {
      return handleContentServiceError(err);
    }
  }
}
