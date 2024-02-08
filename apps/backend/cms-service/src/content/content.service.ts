import { Injectable } from '@nestjs/common';
import {
  CreateContentErrorResponse_ErrorCode,
  CreateContentRequest,
  CreateContentResponse,
  DeleteContentByIdErrorResponse_ErrorCode,
  DeleteContentByIdRequest,
  DeleteContentByIdResponse,
  GetContentByIdErrorResponse_ErrorCode,
  GetContentByIdRequest,
  GetContentByIdResponse,
  UpdateContentByIdErrorResponse_ErrorCode,
  UpdateContentByIdRequest,
  UpdateContentByIdResponse,
} from './content.pb';
import { ContentDatabaseProvider } from './providers/db.provider';

@Injectable()
export class ContentService {
  constructor(private readonly database: ContentDatabaseProvider) {}

  async createContent(
    request: CreateContentRequest,
  ): Promise<CreateContentResponse> {
    try {
      const success = await this.database.createContent(request);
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
        return { success: { raw: success.raw as string } };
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
      else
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
      if (err.message === 'DOES_NOT_EXIST')
        return {
          error: {
            code: UpdateContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === 'INVALID_ROW')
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
    request: DeleteContentByIdRequest,
  ): Promise<DeleteContentByIdResponse> {
    try {
      const success = await this.database.deleteContentById(request);
      console.log(success);
      if (success) return { success };
      return {
        error: {
          code: DeleteContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (err.message === 'DOES_NOT_EXIST')
        return {
          error: {
            code: DeleteContentByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.message === 'INVALID_ID')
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
}
