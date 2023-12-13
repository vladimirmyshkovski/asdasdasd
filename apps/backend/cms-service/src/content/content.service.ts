import { Injectable } from '@nestjs/common';
import {
  CreateContentErrorResponse_ErrorCode,
  CreateContentRequest,
  CreateContentResponse,
  GetContentErrorResponse_ErrorCode,
  GetContentRequest,
  GetContentResponse,
  UpdateContentErrorResponse_ErrorCode,
  UpdateContentRequest,
  UpdateContentResponse,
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
      else
        return {
          error: {
            code: CreateContentErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }

  async getContentById(
    request: GetContentRequest,
  ): Promise<GetContentResponse> {
    try {
      const success = await this.database.getContentById(request);
      if (success) {
        return { success };
      }
      return {
        error: {
          code: GetContentErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    } catch (err) {
      if (err.errorMessage === 'INVALID_ID')
        return {
          error: {
            code: GetContentErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: GetContentErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }

  async updateContentById(
    request: UpdateContentRequest,
  ): Promise<UpdateContentResponse> {
    try {
      const success = await this.database.updateContentById(request);
      if (success) {
        return { success };
      }
      return {
        error: {
          code: UpdateContentErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    } catch (err) {
      if (err.errorMessage === 'INVALID_ID')
        return {
          error: {
            code: UpdateContentErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (err.errorMessage === 'INVALID_ROW')
        return {
          error: {
            code: UpdateContentErrorResponse_ErrorCode.INVALID_RAW,
            message: 'invalid row',
          },
        };
      else
        return {
          error: {
            code: UpdateContentErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }
}
