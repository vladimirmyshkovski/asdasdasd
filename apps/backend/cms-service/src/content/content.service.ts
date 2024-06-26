import { Injectable } from '@nestjs/common';
import {
  CreateContentErrorResponse_ErrorCode,
  CreateContentRequest,
  CreateContentResponse,
  DeleteContentByIdErrorResponse_ErrorCode,
  DeleteContentByIdResponse,
  GetContentByIdErrorResponse_ErrorCode,
  GetContentByIdRequest,
  GetContentByIdResponse,
  RestoreContentByIdErrorResponse_ErrorCode,
  RestoreContentByIdResponse,
  UpdateContentByIdErrorResponse_ErrorCode,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
} from './content.pb';
import { ContentDatabaseProvider } from './providers/db.provider';
import { DeleteContentByIdRequestDto } from './dto/deleteContentById.dto';
import { RestoreContentByIdRequestDto } from './dto/restoreContentByIdRequest.dto';

@Injectable()
export class ContentService {
  constructor(private readonly database: ContentDatabaseProvider) {}

  async createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> {
    try {
      const jsonedRaw = JSON.parse(
        request.raw.replace(new RegExp("'", 'g'), '"'),
      );
      const success = await this.database.createContent({ raw: jsonedRaw });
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
    request: GetContentByIdRequest,
  ): Promise<GetContentByIdResponse> {
    try {
      const success = await this.database.getContentById(request);
      if (success) {
        return { success: { raw: JSON.stringify(success.raw) } };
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
    request: UpdateContentByIdRequest,
  ): Promise<UpdateContentByIdResponse> {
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
  ): Promise<DeleteContentByIdResponse> {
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
  ): Promise<RestoreContentByIdResponse> {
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
