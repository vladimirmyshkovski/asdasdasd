import { SchedulerRegistry } from '@nestjs/schedule';
import { Queue } from 'bull';
import type {
  DeletePublicationByIdResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  RestorePublicationByIdResponse,
  UnpublishPublicationByIdRequest,
  UnpublishPublicationByIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import type {
  SendMessageInChannelByAppIdSuccessResponse,
  FileRequest,
  DeletePostByIdRequest,
  DeletePostByIdSuccessResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '../../edgeql/queries';
import { ContentService } from '../content';
import {
  CreatePublicationOutputDto,
  CreatePublicationRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  RestorePublicationByIdRequestDto,
  DeletePublicationByIdRequestDto,
  PublishPostInputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
  UpdatePublicationByIdResponseDto,
  FileRequestDto,
} from '@kvads/proto/dist/target/cms/publication/dto';
import { PublicationStatus } from '@kvads/proto/dist/target/cms/cms.interfaces';
import { TelegramChannelGrpcServiseProvider } from './provider/grcp.channel.provider';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationByIdRequest.dto';
import {
  PublicationDatabaseProvider,
  PublicationJobDatabaseProvider,
} from './provider';
import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { PublicationServiceErrorCode } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { logger } from './publication.logger';
import { EdgeDBError } from 'edgedb';

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    @InjectQueue('cms:publication')
    private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    // private readonly telegramAppGrcpServiseProvider: TelegramAppGrpcServiseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly contentService: ContentService,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { contentId, planId, channelId, postId, startDate, endDate } =
      request;
    const { id } = await this.publicationDatabaseProvider.createPublication(
      request,
    );

    if (startDate) {
      const callback = async () => {
        console.log('need to create publication');
        console.log(`${channelId}`);
        await this.publishPublicationById({ id });
      };
      const date = new Date(startDate);
      console.log('date', date);
      this.addPublicationTask({ id, callback, date });

      const now = new Date();
      console.log('now', date);
      const delay = date.getTime() - now.getTime();
      console.log('delay', delay);
      const task = await this.publicationQueue.add(
        'publish',
        { id },
        { delay },
      );
      console.log('task', task);
    }

    if (endDate) {
    }

    if (!startDate && !endDate) {
      await this.publishPublicationById({ id });
    }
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

  async publishPublicationById(
    input: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    this.logger.log('input in publishPublicationById', input);
    try {
      const { id } = input;
      const publication = await this.getPublicationById({ id });
      if (publication.postId) {
        return {
          error: {
            code: PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED,
            message: 'PUBLICATION_IS_ALREADY_PUBLISHED',
          },
        };
      }
      this.logger.log('publication in publishPublicationById', publication);
      const content = await this.getContentByPublication(publication);
      this.logger.log('content in publishPublicationById', content);
      const channelId = publication.channelId || '';
      const files = JSON.parse(content) as FileRequestDto[];
      const postOutput = await this.publishPostAndGetOutput({
        channelId,
        files,
        appId: '',
        message: '',
      });
      console.log('postOutput', postOutput);
      const status = 'Published' as unknown as PublicationStatus;

      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        channelId,
        contentId:
          publication.content?.id == undefined ? '' : publication.content?.id,
        postId: postOutput.postId,
        planId: publication.plan.id,
        startDate: publication.startDate,
        endDate: publication.endDate,
        status,
      });
      return { success: { id: postOutput.postId } };
    } catch (err) {
      console.log(err);
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: err,
        },
      };
    }
  }

  async unpublishPublicationById(
    input: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    try {
      const { id } = input;
      const publication = await this.getPublicationById({ id });

      if (publication.postId != null) {
        const deletedPostRes = await this.deletePost({
          postId: publication.postId,
        });
        console.log('deletedAmount', deletedPostRes.deletedMessagesAmount);

        await this.updatePublicationById({
          ...publication,
          contentId: publication.content ? publication.content.id : '',
          planId: publication.plan ? publication.plan.id : '',
          channelId: publication.channelId ? publication.channelId : '',
          postId: undefined,
          status: 'Created' as unknown as PublicationStatus,
        });

        return {
          success: {
            deletedMessagesAmount: deletedPostRes.deletedMessagesAmount,
          },
        };
      }
      return {
        success: { deletedMessagesAmount: 0 },
      };
    } catch (e) {
      if (e.message.includes('response was null')) {
        return {
          error: {
            code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
            message: 'PUBLICATION_DOES_NOT_EXIST',
          },
        };
      }
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: e.message,
        },
      };
    }
  }

  private async publishPostAndGetOutput(
    postInput: PublishPostInputDto,
  ): Promise<SendMessageInChannelByAppIdSuccessResponse> {
    const resp = await this.telegramChannelGrcpServiseProvider.publishPost({
      channelId: postInput.channelId,
      files: postInput.files,
    });
    if (!resp.success) {
      console.log(resp.error);
      if (resp.error) throw new Error(resp.error.message);
      throw new Error('UNRECOGNISED');
    }
    return resp.success;
  }

  async getContentByPublication(
    input: GetPublicationByIdOutputDto,
  ): Promise<string> {
    if (input.content) {
      const id = input.content.id;
      const content = await this.contentService.getContentById({
        id,
      });
      if (!content.success) {
        console.log(content.error);
        if (content.error) throw new Error(content.error?.message);
        // else throw new Error('UNRECOGNISED');
      }
      if (content.success) {
        return content.success.raw;
      }
      throw new Error('UNRECOGNISED');
    }
    throw new Error('UNRECOGNISED');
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
      // postId: response.postId ? response.postId : undefined;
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
    }
    return {
      error: {
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: '',
      },
    };
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    console.log('request in getPublicationsByPlanId', request);
    const response =
      await this.publicationDatabaseProvider.getPublicationsByPlanId(request);
    console.log('response in getPublicationsByPlanId', response);
    return response;
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
  ): Promise<GetPublicationsByChannelIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByChannelId(
      request,
    );
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    try {
      const { id, contentId, channelId, planId, postId, startDate, endDate } =
        request;
      const publication = await this.getPublicationById({ id });
      if (
        publication.postId &&
        postId &&
        publication.content &&
        publication.content.id !== contentId
      ) {
        const oldContent = this.contentService.handleGetContentErrors(
          await this.contentService.getContentById({
            id: publication.content.id,
          }),
        );
        const newContent = this.contentService.handleGetContentErrors(
          await this.contentService.getContentById({
            id: contentId,
          }),
        );

        await this.telegramChannelGrcpServiseProvider.updatePost({
          postId: postId,
          oldContent: { files: JSON.parse(oldContent.raw) as FileRequest[] },
          newContent: { files: JSON.parse(newContent.raw) as FileRequest[] },
        });
      }
      const startAt = publication.startDate; // request.startDate;
      const endAt = publication.endDate;
      const status = request.status as unknown as PublicationStatus;
      const response =
        await this.publicationDatabaseProvider.updatePublicationById({
          id,
          channelId: channelId ? channelId : '',
          contentId,
          planId,
          postId: publication.postId ? publication.postId : undefined,
          startDate: startDate ? startDate : '',
          endDate: endDate ? endDate : '',
          status,
        });
      console.log('response in updatePublicationById', response);
      if (response) return { success: { id: response.id } };
      /*
      else
        return {
          error: {
            code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
            message: 'PUBLICATION_DOES_NOT_EXIST',
          },
        };
        */
      return {
        error: {
          code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
          message: 'PUBLICATION_DOES_NOT_EXIST',
        },
      };
    } catch (err) {
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error',
        },
      };
      /*
      const msg: string = err.message;
      if (msg.includes('CONTENT_DOES_NOT_EXIST'))
        return {
          error: {
            code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
            message: err.message,
          },
        };
      else
        return {
          error: {
            code: PublicationServiceErrorCode.UNRECOGNIZED,
            message: 'UNRECOGNIZED',
          },
        };
        */
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    try {
      const { id } = request;
      const publication = await this.getPublicationById({ id });
      console.log('publication', publication);
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id,
        });
      console.log('result', result);
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      await this.unpublishPublicationById(request);

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) return { success };
      return {
        error: {
          code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
          message: 'content does not exist',
        },
      };
    } catch (err) {
      console.log(err);
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error',
        },
      };
      /*
      if (err.code === PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST)
        return {
          error: {
            code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
            message: 'content does not exist',
          },
        };
      else if (err.code === PublicationServiceErrorCode.INVALID_ID)
        return {
          error: {
            code: PublicationServiceErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else
        return {
          error: {
            code: PublicationServiceErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
        */
    }
  }

  private async deletePost(
    postInput: DeletePostByIdRequest,
  ): Promise<DeletePostByIdSuccessResponse> {
    const { success, error } =
      await this.telegramChannelGrcpServiseProvider.deletePost({
        ...postInput,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNISED');
    }
    return success;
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
          code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
          message: 'publication does not exist',
        },
      };
    } catch (err) {
      if (err instanceof EdgeDBError) {
        console.error('EdgedDB Error in RestorePublicationById:', err.name);
      }
      return {
        error: {
          code: PublicationServiceErrorCode.UNRECOGNIZED,
          message: 'Unrecognized error',
        },
      };

      /*
      console.log(err);
      if (err.code === PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST)
        return {
          error: {
            code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
            message: 'publication does not exist',
          },
        };
      else if (err.code === PublicationServiceErrorCode.INVALID_ID)
        return {
          error: {
            code: PublicationServiceErrorCode.INVALID_ID,
            message: 'invalid id',
          },
        };
      else if (err.code === PublicationServiceErrorCode.IS_NOT_DELETED)
        return {
          error: {
            code: PublicationServiceErrorCode.IS_NOT_DELETED,
            message: 'publication is not deleted',
          },
        };
      else
        return {
          error: {
            code: PublicationServiceErrorCode.UNRECOGNIZED,
            message: 'unknown error',
          },
        };
      */
    }
  }
}
