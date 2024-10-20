import { Injectable } from '@nestjs/common';
import { ErrorCode } from '@kvads/proto/dist/target/cms/content/content.pb';
import { ContentDatabaseProvider } from './providers';
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  // GetContentByIdResponseDto,
  //GetContentByIdSuccessResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@kvads/proto/dist/target/cms/content/dto';
import {
  GetContentByIdResponseDto,
  GetContentByIdSuccessResponseDto,
} from './dto/getContentById.dto';
import { MessageContentDto } from './dto';

@Injectable()
export class ContentService {
  // eslint-disable-next-line prettier/prettier
  constructor(private readonly database: ContentDatabaseProvider) { }

  async createContent(
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    try {
      const raw = JSON.parse(request.raw);
      const success = await this.database.createContent({
        raw,
        versionId: '1',
      });
      const messageContent = raw as any;
      for (let i = 0; i < messageContent.files.length; i++) {
        await this.database.createMessageContent({
          contentId: success.id,
          prevId: messageContent.prevId,
          text: messageContent.files[i].text,
          url: messageContent.files[i].url,
        });
      }
      if (success) {
        return { success };
      }
      console.log(success);
      return {
        error: {
          code: ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    } catch (err) {
      if (err.errorMessage === 'INVALID_RAW')
        return {
          error: {
            code: ErrorCode.INVALID_RAW,
            message: 'invalid data',
          },
        };
      else {
        console.log(err);
        return {
          error: {
            code: ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
      }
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
      return {
        error: {
          code: ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      if (err.errorMessage === 'INVALID_ID')
        return {
          error: {
            code: ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else console.log(err);
      return {
        error: {
          code: ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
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

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    try {
      request.raw = JSON.parse(request.raw);
      const prevContent = await this.getContentById({ id: request.id });
      if (!prevContent.success) {
        if (prevContent.error) {
          return {
            error: {
              code: prevContent.error.code,
              message: prevContent.error.message,
            },
          };
        }
        return {
          error: {
            code: ErrorCode.UNRECOGNIZED,
            message: 'UNRECOGNIZED',
          },
        };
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
        await this.database.updateContentById({
          id: prevContent.success.id,
          raw: {},
          prevContentId: prevContent.success.prev,
          nextContentId: nextContent.id,
        });

        // const newMessages = await this.database.getMessageContentByContentId({
        //   contentId: nextContent.id,
        // });

        // for (let i = 0; i < newMessages.length; i++) {
        //   await this.database.updateMessageContentById({
        //     id: newMessages[i].id,
        //     contentId: nextContent.id,
        //     text: newMessages[i].text,
        //     url: newMessages[i].url,
        //     prevId: '',
        //   });
        // }

        return { success: nextContent };
      }
      return {
        error: {
          code: ErrorCode.UNRECOGNIZED,
          message: 'UNRECOGNIZED',
        },
      };
    } catch (err) {
      if (err.message === ErrorCode.DOES_NOT_EXIST)
        return {
          error: {
            code: ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === ErrorCode.INVALID_RAW)
        return {
          error: {
            code: ErrorCode.INVALID_RAW,
            message: 'invalid row',
          },
        };
      else
        return {
          error: {
            code: ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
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
      if (success) return { success };
      return {
        error: {
          code: ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === ErrorCode.DOES_NOT_EXIST)
        return {
          error: {
            code: ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === ErrorCode.INVALID_ID)
        return {
          error: {
            code: ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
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
      return {
        error: {
          code: ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === ErrorCode.DOES_NOT_EXIST)
        return {
          error: {
            code: ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === ErrorCode.INVALID_ID)
        return {
          error: {
            code: ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (err.message === ErrorCode.IS_NOT_DELETED)
        return {
          error: {
            code: ErrorCode.IS_NOT_DELETED,
            message: 'content is not deleted',
          },
        };
      else
        return {
          error: {
            code: ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }
}
