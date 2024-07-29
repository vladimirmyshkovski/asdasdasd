import { Injectable } from '@nestjs/common';
import {
  CreateContentErrorResponse_ErrorCode,
  DeleteContentByIdErrorResponse_ErrorCode,
  GetContentByIdErrorResponse_ErrorCode,
  RestoreContentByIdErrorResponse_ErrorCode,
  UpdateContentByIdErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/cms/content/content.pb';
import { ContentDatabaseProvider } from './providers';
import {
  CreateContentRequestDto,
  CreateContentResponseDto,
  DeleteContentByIdRequestDto,
  DeleteContentByIdResponseDto,
  GetContentByIdRequestDto,
  GetContentByIdResponseDto,
  RestoreContentByIdRequestDto,
  RestoreContentByIdResponseDto,
  UpdateContentByIdRequestDto,
  UpdateContentByIdResponseDto,
} from '@kvads/proto/dist/target/cms/content/dto';

@Injectable()
export class ContentService {
  constructor(private readonly database: ContentDatabaseProvider) {}

  async createContent(
    request: CreateContentRequestDto,
  ): Promise<CreateContentResponseDto> {
    try {
      const raw = JSON.parse(request.raw.replace(new RegExp("'", 'g'), '"'));
      const success = await this.database.createContent({ raw });
      if (success) {
        return { success };
      }
      console.log(success);
      return {
        error: {
          code: CreateContentErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    } catch (err) {
      if (err.errorMessage === 'INVALID_RAW')
        return {
          error: {
            code: CreateContentErrorResponse_ErrorCode.INVALID_RAW,
            message: 'invalid data',
          },
        };
      else {
        console.log(err);
        return {
          error: {
            code: CreateContentErrorResponse_ErrorCode.UNRECOGNIZED,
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
        return {
          success: {
            id: request.id,
            raw: JSON.stringify(success.raw),
            versionId: success.versionId,
          },
        };
      }
      return {
        error: {
          code: GetContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      if (err.errorMessage === 'INVALID_ID')
        return {
          error: {
            code: GetContentByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else console.log(err);
      return {
        error: {
          code: GetContentByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async updateContentById(
    request: UpdateContentByIdRequestDto,
  ): Promise<UpdateContentByIdResponseDto> {
    try {
      const success = await this.database.updateContentById(request);
      if (success) {
        return { success };
      }
      return {
        error: {
          code: UpdateContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      if (
        err.message === UpdateContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST
      )
        return {
          error: {
            code: UpdateContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (
        err.message === UpdateContentByIdErrorResponse_ErrorCode.INVALID_RAW
      )
        return {
          error: {
            code: UpdateContentByIdErrorResponse_ErrorCode.INVALID_RAW,
            message: 'invalid row',
          },
        };
      else
        return {
          error: {
            code: UpdateContentByIdErrorResponse_ErrorCode.UNRECOGNIZED,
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
          code: DeleteContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (
        err.message === DeleteContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST
      )
        return {
          error: {
            code: DeleteContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (
        err.message === DeleteContentByIdErrorResponse_ErrorCode.INVALID_ID
      )
        return {
          error: {
            code: DeleteContentByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: DeleteContentByIdErrorResponse_ErrorCode.UNRECOGNIZED,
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
          code: RestoreContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (
        err.message === RestoreContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST
      )
        return {
          error: {
            code: RestoreContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (
        err.message === RestoreContentByIdErrorResponse_ErrorCode.INVALID_ID
      )
        return {
          error: {
            code: RestoreContentByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (
        err.message === RestoreContentByIdErrorResponse_ErrorCode.IS_NOT_DELETED
      )
        return {
          error: {
            code: RestoreContentByIdErrorResponse_ErrorCode.IS_NOT_DELETED,
            message: 'content is not deleted',
          },
        };
      else
        return {
          error: {
            code: RestoreContentByIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }
}
