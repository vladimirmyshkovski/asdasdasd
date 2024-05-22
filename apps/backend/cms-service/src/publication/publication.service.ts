import { Injectable, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import type {
  GetPublicationByIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
  UpdatePublicationByIdReturns,
} from '../../edgeql/queries';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  CreatePublicationOutputDto,
  CreatePublicationRequestDto,
  GetPublicationByIdInputDto,
} from './dto';
import { logger } from './publication.logger';
import {
  DeletePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdResponse,
  RestorePublicationByIdErrorResponse_ErrorCode,
  RestorePublicationByIdResponse,
} from './publication.pb';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationById';
import { ProviderDatabaseProvider } from './providers/db.provider';
import { RestorePublicationByIdRequestDto } from './dto/restorePublicationByIdRequest.dto';
import { DeletePublicationByIdRequestDto } from './dto/deletePublicationById.dto';

@Injectable()
export class PublicationService implements OnModuleInit {
  private logger = logger;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    private readonly $edgedb: EdgeDBService,
    private readonly publicationDatabaseProvider: ProviderDatabaseProvider,
  ) {}

  onModuleInit() {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { channelId, contentId, planId, postId } = request;
    const startAt = new Date();
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    const { id } = await this.publicationDatabaseProvider.createPublication({
      contentId,
      planId,
      postId,
      startAt,
      endAt,
    });
    if (startAt) {
      const callback = () => {
        console.log('need to create publication');
        console.log(`${channelId}`);
      };
      this.addPublicationTask({ id, callback, date: startAt });
    } else if (endAt) {
      const callback = () => {
        console.log('deletion!!!!');
        console.log(`${channelId}`);
      };
      this.addPublicationTask({ id, callback, date: startAt });
    } else if (!startAt && !endAt) {
      throw new Error('Fuck yeah');
    }
    return { id };
  }

  private async addPublicationTask(opts: {
    id: string;
    date: Date;
    callback: (...args: any) => void;
  }) {
    const { id, date, callback } = opts;
    const now = new Date();
    const milliseconds = now.getMilliseconds() - date.getMilliseconds() + 30000;
    const timeout = setTimeout(callback, milliseconds);
    this.schedulerRegistry.addTimeout(id, timeout);
  }

  async getPublicationById(
    request: GetPublicationByIdInputDto,
  ): Promise<GetPublicationByIdReturns | null> {
    return await this.publicationDatabaseProvider.getPublicationById(request);
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByPlanId(
      request,
    );
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdReturns> {
    const { id, contentId, planId, postId } = request;
    const startAt = new Date(); // request.startDate;
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    return await this.publicationDatabaseProvider.updatePublicationById({
      id,
      contentId,
      planId,
      postId,
      startAt,
      endAt,
    });
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    try {
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id: request.id,
        });
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) return { success };
      return {
        error: {
          code: DeletePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (
        err.message ===
        DeletePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST
      )
        return {
          error: {
            code: DeletePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (
        err.message === DeletePublicationByIdErrorResponse_ErrorCode.INVALID_ID
      )
        return {
          error: {
            code: DeletePublicationByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: DeletePublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }

  async restorePublicationById(
    request: RestorePublicationByIdRequestDto,
  ): Promise<RestorePublicationByIdResponse> {
    try {
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id: request.id,
        });
      if (result && !result.isDeleted) throw new Error('IS_NOT_DELETED');

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) return { success };
      return {
        error: {
          code: RestorePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      if (
        err.message ===
        RestorePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST
      )
        return {
          error: {
            code: RestorePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (
        err.message === RestorePublicationByIdErrorResponse_ErrorCode.INVALID_ID
      )
        return {
          error: {
            code: RestorePublicationByIdErrorResponse_ErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (
        err.message ===
        RestorePublicationByIdErrorResponse_ErrorCode.IS_NOT_DELETED
      )
        return {
          error: {
            code: RestorePublicationByIdErrorResponse_ErrorCode.IS_NOT_DELETED,
            message: 'content is not deleted',
          },
        };
      else
        return {
          error: {
            code: RestorePublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
    }
  }
}
