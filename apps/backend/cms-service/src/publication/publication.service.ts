import { Injectable } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';
import {
  DeletePublicationByIdErrorResponse_ErrorCode,
  DeletePublicationByIdResponse,
  GetPublicationsByPlanChannelIdErrorResponse_ErrorCode,
  PublishPublicationByIdErrorResponse_ErrorCode,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  RestorePublicationByIdErrorResponse_ErrorCode,
  RestorePublicationByIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import {
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdSuccessResponse,
  SendMessageInChannelByAppIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/app.pb';
import type {
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
  UpdatePublicationByIdReturns,
} from '../../edgeql/queries';
import { ContentService } from '../content';
import {
  CreatePublicationOutputDto,
  CreatePublicationRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  UpdatePublicationByIdRequestDto,
  RestorePublicationByIdRequestDto,
  DeletePublicationByIdRequestDto,
  PublishPostInputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
} from './dto';
import { logger } from './publication.logger';
import { TelegramAppGrpcServiseProvider } from './grpcProviders';
import { PublicationDatabaseProvider } from './dbProviders';
import { PublicationJobDatabaseProvider } from './dbProviders';

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    @InjectQueue('cms:publication')
    private publicationQueue: Queue,
    private schedulerRegistry: SchedulerRegistry,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramAppGrcpServiseProvider: TelegramAppGrpcServiseProvider,
    private readonly contentService: ContentService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, postId } = request;
    const startAt = new Date();
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    const { id } = await this.publicationDatabaseProvider.createPublication({
      channelId,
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

  async createPublishTask(input: {
    id: string;
  }): Promise<PublishPublicationByIdResponse> {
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
    console.log('createPublishTask::job', job);
    const startAt = new Date();
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    //job.opts = { jobId: };
    const publicationJobId =
      await this.publicationJobDatabaseProvider.createJob({
        jobId: job.id.toString(),
        publicationId: id,
        startAt,
        endAt,
      });
    return { success: { id: publicationJobId.id } };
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
  async publishPublicationById(
    input: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    try {
      console.log('input', input);
      const { id } = input;
      const publication = await this.getPublicationById({ id });
      console.log('publication', publication);
      const content = await this.getContentByPublication(publication);
      console.log('content', content);

      const channelId = publication.channelId || JSON.parse(content).channelId;
      const postInput = JSON.parse(content) as PublishPostInputDto;
      const postOutput = await this.publishPostAndGetOutput(postInput);
      console.log('postOutput', postOutput);

      const data = {
        id,
        channelId,
        contentId:
          publication.content?.id == undefined ? '' : publication.content?.id,
        postId: postOutput.postId,
        planId: publication.plan.id,
        startAt: new Date(publication.startDate),
        endAt: new Date(publication.endDate),
        status: 'Published',
      } as const;

      console.log('data', data);

      await this.publicationDatabaseProvider.updatePublicationById(data);
      return { success: { id: postOutput.postId } };
      //return { success: { id: 'id' } };
    } catch (err) {
      console.log(err);
      return {
        error: {
          code: PublishPublicationByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: err,
        },
      };
    }
  }

  private async publishPostAndGetOutput(
    postInput: PublishPostInputDto,
  ): Promise<SendMessageInChannelByAppIdSuccessResponse> {
    const resp = await this.telegramAppGrcpServiseProvider.publicPost({
      ...postInput,
    });
    if (!resp.success) {
      console.log(resp.error);
      if (resp.error) throw new Error(resp.error.message);
      else throw new Error('UNRECOGNISED');
    }
    return resp.success;
  }

  async getContentByPublication(
    input: GetPublicationByIdOutputDto,
  ): Promise<string> {
    //console.log('content', input);
    if (input.content) {
      const content = await this.contentService.getContentById({
        id: input.content.id,
      });
      if (!content.success) {
        console.log(content.error);
        if (content.error) throw new Error(content.error?.message);
        else throw new Error('UNRECOGNISED');
      }
      return content.success.raw;
    } else throw new Error('UNRECOGNISED');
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
  ): Promise<GetPublicationByIdOutputDto> {
    console.log('request in getPublicationById', request);
    const response = await this.publicationDatabaseProvider.getPublicationById(
      request,
    );
    console.log('response in getPublicationById', response);

    if (!response) throw new Error('getPublicationById::response was null');
    return {
      ...response,
      text: '',
      tags: [],
      id: response.id,
      // channelId: '',
      // postId: '',
    };
  }

  async getPublicationsByPlanChannelId(
    request: GetPublicationsByPlanChannelIdRequestDto,
  ): Promise<GetPublicationsByPlanChannelIdResponseDto> {
    const publications =
      await this.publicationDatabaseProvider.getPublicationsByPlanChannelId({
        ...request,
        offset: Number(request.offset),
        limit: Number(request.limit),
      });

    const success = {
      publications,
    } as GetPublicationsByPlanChannelIdSuccessResponseDto;
    if (publications) {
      return {
        success,
      };
    } else {
      return {
        error: {
          code: GetPublicationsByPlanChannelIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: '',
        },
      };
    }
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
    const { id, contentId, channelId, planId, postId, status } = request;
    const startAt = new Date(); // request.startDate;
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
    return await this.publicationDatabaseProvider.updatePublicationById({
      id,
      channelId,
      contentId,
      planId,
      postId,
      startAt,
      endAt,
      status: status as 'Archived' | 'Created' | 'Planed' | 'Published',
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

      const publication = await this.getPublicationById({ id: request.id });
      if (publication.postId != null) {
        const deletedPostRes = await this.deletePost({
          postId: publication.postId,
          messageIds: [],
        });
        console.log('deletedAmount', deletedPostRes.deletedAmount);
      }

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

  private async deletePost(
    postInput: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdSuccessResponse> {
    const resp = await this.telegramAppGrcpServiseProvider.deletePost({
      ...postInput,
    });
    if (!resp.success) {
      console.log(resp.error);
      if (resp.error) throw new Error(resp.error.message);
      else throw new Error('UNRECOGNISED');
    }
    return resp.success;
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
      if (success) {
        await this.publishPublicationById({ id: request.id });
        return { success };
      }
      return {
        error: {
          code: RestorePublicationByIdErrorResponse_ErrorCode.DOES_NOT_EXIST,
          message: 'publication does not exist',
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
            message: 'publication does not exist',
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
            message: 'publication is not deleted',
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
