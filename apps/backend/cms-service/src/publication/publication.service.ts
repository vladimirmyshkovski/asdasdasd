import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import type {
  GetPublicationByIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
  UpdatePublicationByIdReturns,
} from '../../edgeql/queries';
import {
  CreatePublicationOutputDto,
  CreatePublicationRequestDto,
  GetPublicationByIdInputDto,
} from './dto';
import { logger } from './publication.logger';
import {
  DeletePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdResponse,
  PublicPublicationByIdErrorResponse_ErrorCode,
  PublicPublicationByIdRequest,
  PublicPublicationByIdResponse,
  RestorePublicationByIdErrorResponse_ErrorCode,
  RestorePublicationByIdResponse,
} from './publication.pb';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationById';
import { RestorePublicationByIdRequestDto } from './dto/restorePublicationByIdRequest.dto';
import { DeletePublicationByIdRequestDto } from './dto/deletePublicationById.dto';
import { PublicPostInputDto, PublicPostRequestDto } from './dto/publicPost.dto';
import { TelegramAppGrcpServiseProvider } from './providers/appGrcp.provider';
import { ContentService } from '../content/content.service';
import { TelegramPostGrcpServiseProvider } from './providers/postGrcp.provider';
import { GetContentByIdResponse } from '../content/content.pb';
import { PublicationDatabaseProvider } from './provider';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    @InjectQueue('cms:publication')
    private publicationQueue: Queue,
    private schedulerRegistry: SchedulerRegistry,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly telegramAppGrcpServiseProvider: TelegramAppGrcpServiseProvider,
    private readonly telegramPostGrcpServiseProvider: TelegramPostGrcpServiseProvider,
    private readonly contentService: ContentService,
  ) {}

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
    /*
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
    */
    return { id };
  }

  async createPublishTask(input: { id: string }): Promise<void> {
    const { id } = input;
    const job = await this.publicationQueue.add(
      'publish',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 3,
      },
    );
    console.log('job', job);
  }

  async createUpdateTask(input: { id: string }): Promise<void> {
    const { id } = input;
    const job = await this.publicationQueue.add(
      'update',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 2,
      },
    );
    console.log('job', job);
  }

  async createUnpublishTask(input: { id: string }): Promise<void> {
    const { id } = input;
    const job = await this.publicationQueue.add(
      'unpublish',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 1,
      },
    );
    console.log('job', job);
  }

  // TODO: Need to rename from 'public' to 'publish'
  async publicPublicationById(
    input: PublicPublicationByIdRequest,
  ): Promise<PublicPublicationByIdResponse> {
    try {
      const content = await this.getContentByPublication({
        publicationId: input.id,
      });

      if (!content.success) {
        console.log(content.error);
        if (content.error) throw new Error(content.error?.message);
        else throw new Error('UNRECOGNISED');
      }

      const postInput = JSON.parse(content.success.raw) as PublicPostInputDto;
      const resp = await this.telegramAppGrcpServiseProvider.publicPost({
        appId: postInput.appId,
        channelId: postInput.channelId,
        message: postInput.message,
        files: postInput.files,
      });
      if (!resp.success) {
        console.log(resp.error);
        if (resp.error) throw new Error(resp.error.message);
        else throw new Error('UNRECOGNISED');
      }
      const { groupedId, singleMessageId, fileIds } = resp.success;
      const postId = await this.telegramPostGrcpServiseProvider.createPost({
        channel: postInput.channelId,
        url: resp.success.url,
        raw: JSON.stringify({ groupedId, singleMessageId, fileIds }),
      });
      if (!postId.success) {
        console.log(postId.error);
        if (postId.error) throw new Error(postId.error.message);
        else throw new Error('UNRECOGNISED');
      }

      return { success: { id: postId.success.id } };
    } catch (err) {
      console.log(err);
      return {
        error: {
          code: PublicPublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: err,
        },
      };
    }
    //this.telegramAppGrcpServiseProvider.publicPost(input);
  }

  async getContentByPublication(
    input: PublicPostRequestDto,
  ): Promise<GetContentByIdResponse> {
    const pbl = await this.getPublicationById({ id: input.publicationId });
    //console.log(pbl);
    if (pbl && pbl.content) {
      return await this.contentService.getContentById({
        id: pbl.content.id,
      });
    } else throw new Error('UNRECOGNISED');

    //   if (content) {
    //     return content;
    //   }

    //   if (content) {
    //     return content;
    //     const postInput = content.raw as PublicPostInputDto;
    //     //console.log(postInput.files);
    //     const resp = await this.telegramAppGrcpServiseProvider.publicPost({
    //       appId: postInput.appId,
    //       channelId: postInput.channelId,
    //       message: postInput.message,
    //       files: postInput.files,
    //     });
    //     if (!resp.success) {
    //       console.log(resp.error);
    //       return;
    //     }
    //     const { groupedId, singleMessageId, fileIds } = resp.success;
    //     const postId = await this.telegramPostGrcpServiseProvider.createPost({
    //       channel: postInput.channelId,
    //       url: resp.success.url,
    //       raw: JSON.stringify({ groupedId, singleMessageId, fileIds }),
    //     });
    //     if (!postId.success) {
    //       console.log(postId.error);
    //       return;
    //     }
    //     console.log(postId.success.id);
    //   }
    // }
    // //this.telegramAppGrcpServiseProvider.publicPost(input);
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
