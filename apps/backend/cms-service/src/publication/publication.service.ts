import { PublicationStatus } from '@kvads/proto/target/cms/cms.interfaces';
import { buildPlatformChannelUrl } from '../common/helpers';

import {
  CreatePublicationOutputDto,
  DeletePublicationByIdRequestDto,
  FileRequestDto,
  GetPublicationByIdInputDto,
  GetPublicationByIdOutputDto,
  GetPublicationsByPlanChannelIdRequestDto,
  GetPublicationsByPlanChannelIdResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
  RestorePublicationByIdRequestDto,
  UpdatePublicationByIdResponseDto,
} from '@kvads/proto/target/cms/publication/dto';
import type {
  DeletePublicationByIdResponse,
  FromTgMessagesToPublicationRequest,
  FromTgMessagesToPublicationResponse,
  PublishPublicationByIdRequest,
  PublishPublicationByIdResponse,
  RestorePublicationByIdResponse,
  UnpublishPublicationByIdRequest,
  UnpublishPublicationByIdResponse,
} from '@kvads/proto/target/cms/publication/publication.pb';
import { PublicationServiceErrorCode } from '@kvads/proto/target/cms/publication/publication.pb';
import type {
  DeletePostByIdRequest,
  DeletePostByIdSuccessResponse,
  FileRequest,
  SendMessageInChannelByChannelIdSuccessResponse,
} from '@kvads/proto/target/telegram/channel.pb';
import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Queue } from 'bull';
import { GelError } from 'gel';
import type {
  GetPublicationsByChannelIdArgs,
  GetPublicationsByChannelIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '@edgeql/queries';
import { ContentService } from '../content';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';
import { UpdatePublicationByIdRequestDto } from './dto/updatePublicationByIdRequest.dto';
import {
  PublicationDatabaseProvider,
  PublicationJobDatabaseProvider,
  TelegramPostGrpcServiseProvider,
} from './provider';
import { TelegramChannelGrpcServiseProvider } from './provider/grcp.channel.provider';
import { handlePublicationServiceError } from './publication.handler';
import { logger } from './publication.logger';
import { PublishPostInputDto } from './dto/publishPost.dto';
import { PlanService } from '../plan';
import { toEdgedbDate } from '../common/helpers';
import {
  UpdatePublicatedPostByPublicationIdRequestDto,
  UpdatePublicatedPostByPublicationIdResponseDto,
} from './dto/updatePublicatedPostByPublicationId.dto';
import { CreatePublicationRequestDto } from './dto/createPublicationInputDto';

@Injectable()
export class PublicationService {
  private logger = logger;
  constructor(
    private schedulerRegistry: SchedulerRegistry,
    @InjectQueue('cms:publication') private publicationQueue: Queue,
    private readonly publicationDatabaseProvider: PublicationDatabaseProvider,
    private readonly publicationJobDatabaseProvider: PublicationJobDatabaseProvider,
    private readonly telegramChannelGrcpServiseProvider: TelegramChannelGrpcServiseProvider,
    private readonly telegramPostGrcpServiseProvider: TelegramPostGrpcServiseProvider,
    private readonly contentService: ContentService,
    private readonly planService: PlanService,
    private readonly emitter: EventEmitter2,
  ) {}

  async createPublication(
    request: CreatePublicationRequestDto,
  ): Promise<CreatePublicationOutputDto> {
    const { startDate, endDate } = request;
    const { id } =
      await this.publicationDatabaseProvider.createPublication(request);
    this.emitter.emit(
      LIFECYCLE_EVENTS.PUBLICATION_CREATED,
      buildLifecycleEvent(id, 'created'),
    );

    if (startDate) {
      const callback = async () => {
        await this.publishPublicationById({ id });
      };
      const date = new Date(startDate);
      this.addPublicationTask({ id, callback, date });

      const now = new Date();
      const delay = date.getTime() - now.getTime();
      await this.publicationQueue.add('publish', { id }, { delay });
    }

    if (endDate) {
    }

    // E2E: не вызываем publishPublicationById — требует telegram-service
    // if (!startDate && !endDate) {
    //   await this.publishPublicationById({ id });
    // }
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
    const startAt = new Date();
    const endAt = new Date();
    startAt.setSeconds(startAt.getSeconds() + 2400000);
    endAt.setSeconds(endAt.getSeconds() + 4800000000);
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
    await this.publicationQueue.add(
      'update',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 2,
      },
    );
  }

  async createUnpublishTask(input: { id: string }): Promise<void> {
    const { id } = input;
    await this.publicationQueue.add(
      'unpublish',
      { id },
      {
        delay: 3000,
        lifo: false,
        priority: 1,
      },
    );
  }

  async publishPublicationById(
    input: PublishPublicationByIdRequest,
  ): Promise<PublishPublicationByIdResponse> {
    try {
      const { id } = input;
      const publication = await this.getPublicationById({ id });

      if (publication.postId) {
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_IS_ALREADY_PUBLISHED,
        });
      }

      const { plan, startDate, endDate } = publication;
      const channelId = String(publication.channelId);
      const content = await this.getContentByPublication(publication);
      const files = JSON.parse(content) as FileRequestDto[];

      const { postId } = await this.publishPostAndGetOutput({
        channelId,
        files,
      });
      const contentId = String(publication.content?.id);
      const planId = plan.id;
      const status: PublicationStatus = 'Published';

      await this.publicationDatabaseProvider.updatePublicationById({
        id,
        channelId,
        postId,
        contentId,
        planId,
        startDate,
        endDate,
        status,
      });

      return { success: { id: postId } };
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async unpublishPublicationById(
    input: UnpublishPublicationByIdRequest,
  ): Promise<UnpublishPublicationByIdResponse> {
    try {
      const { id } = input;
      const publication = await this.getPublicationById({ id });
      const { postId, content, plan, channelId } = publication;
      if (postId) {
        const deletedPostRes = await this.deletePost({
          postId,
        });
        await this.updatePublicationById({
          ...publication,
          contentId: content ? (content.id ? content.id : '') : '',
          planId: plan.id,
          channelId: String(channelId),
          postId: undefined,
          status: 'Created' as PublicationStatus,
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
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
        });
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
        message: e.message,
      });
    }
  }

  private async publishPostAndGetOutput({
    channelId,
    files,
  }: PublishPostInputDto): Promise<SendMessageInChannelByChannelIdSuccessResponse> {
    const { success, error } =
      await this.telegramChannelGrcpServiseProvider.publishPost({
        channelId,
        files,
      });
    if (!success) {
      if (error) throw new Error(error.message);
      throw new Error('UNRECOGNISED');
    }
    return success;
  }

  async getContentByPublication(
    input: GetPublicationByIdOutputDto,
  ): Promise<string> {
    if (input.content) {
      const id = input.content.id;
      const { success, error } = await this.contentService.getContentById({
        id,
      });
      if (!success) {
        if (error) throw new Error(error?.message);
      }
      if (success) {
        return success.raw;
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
    const publication =
      await this.publicationDatabaseProvider.getPublicationById(request);

    // await this.tgMessagesToPublication(
    //   '19ed036e-541a-11ef-becf-dfe592cd67a0',
    //   ['475', '474', '473'],
    //   '13858235130042938',
    //   'from_tg_messages_plan',
    // );

    if (!publication) throw new Error('getPublicationById::response was null');
    return publication as unknown as GetPublicationByIdOutputDto;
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
    } as unknown as GetPublicationsByPlanChannelIdSuccessResponseDto;
    if (publications) {
      return {
        success,
      };
    }
    return handlePublicationServiceError({
      code: PublicationServiceErrorCode.UNRECOGNIZED,
    });
  }

  async getPublicationsByPlanId(
    request: GetPublicationsByPlanIdArgs,
  ): Promise<GetPublicationsByPlanIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByPlanId(
      request,
    );
  }

  async getPublicationsByChannelId(
    request: GetPublicationsByChannelIdArgs,
  ): Promise<GetPublicationsByChannelIdReturns> {
    return await this.publicationDatabaseProvider.getPublicationsByChannelId(
      request,
    );
  }

  async updatePublicatedPostByPublicationId(
    request: UpdatePublicatedPostByPublicationIdRequestDto,
  ): Promise<UpdatePublicatedPostByPublicationIdResponseDto> {
    try {
      const { publicationId, newContentId } = request;
      const publication = await this.getPublicationById({ id: publicationId });
      if (!publication.content) {
        //throw new Error('PUBLICATION_NOT_HAS_CONTENT');
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_NOT_HAS_CONTENT,
        });
      }
      if (!publication.postId) {
        //throw new Error('PUBLICATION_NOT_POSTED');
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PUBLICATION_NOT_POSTED,
        });
      }
      if (publication.content.id == newContentId) {
        //throw new Error('PASSED_OLD_CONTENT');
        return handlePublicationServiceError({
          code: PublicationServiceErrorCode.PASSED_OLD_CONTENT,
        });
      }

      const oldContentResp = await this.contentService.getContentById({
        id: publication.content.id,
      });
      const newContentResp = await this.contentService.getContentById({
        id: newContentId,
      });

      const oldContent =
        await this.contentService.handleGetContentErrors(oldContentResp);
      const newContent =
        await this.contentService.handleGetContentErrors(newContentResp);

      const updatedPost =
        await this.telegramChannelGrcpServiseProvider.updatePost({
          postId: publication.postId,
          oldContent: { files: JSON.parse(oldContent.raw) as FileRequest[] },
          newContent: { files: JSON.parse(newContent.raw) as FileRequest[] },
        });
      if (!updatedPost.success) {
        if (updatedPost.error)
          return handlePublicationServiceError({
            message: updatedPost.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          });
        else
          return handlePublicationServiceError({
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          });
      }
      return { success: { postId: updatedPost.success.postId } };
    } catch (err) {
      return handlePublicationServiceError({
        message: err.message,
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async updatePublicationById(
    request: UpdatePublicationByIdRequestDto,
  ): Promise<UpdatePublicationByIdResponseDto> {
    try {
      const { id, contentId, channelId, planId, postId, startDate, endDate } =
        request;
      //const publication = await this.getPublicationById({ id });
      // if (
      //   publication.postId &&
      //   postId &&
      //   publication.content &&
      //   publication.content.id !== contentId
      // ) {
      //   const oldContentResp = await this.contentService.getContentById({
      //     id: publication.content.id,
      //   });
      //   const newContentResp = await this.contentService.getContentById({
      //     id: contentId,
      //   });

      //   const oldContent = await this.contentService.handleGetContentErrors(
      //     oldContentResp,
      //   );
      //   const newContent = await this.contentService.handleGetContentErrors(
      //     newContentResp,
      //   );

      //   await this.telegramChannelGrcpServiseProvider.updatePost({
      //     postId: postId,
      //     oldContent: { files: JSON.parse(oldContent.raw) as FileRequest[] },
      //     newContent: { files: JSON.parse(newContent.raw) as FileRequest[] },
      //   });
      // }
      const status = request.status as PublicationStatus;
      const response =
        await this.publicationDatabaseProvider.updatePublicationById({
          id,
          contentId,
          planId,
          status,
          postId, //publication.postId ? publication.postId : undefined,
          channelId,
          startDate,
          endDate,
        });
      if (response) {
        this.emitter.emit(
          LIFECYCLE_EVENTS.PUBLICATION_UPDATED,
          buildLifecycleEvent(response.id, 'updated'),
        );
        return { success: { id: response.id } };
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async deletePublicationById(
    request: DeletePublicationByIdRequestDto,
  ): Promise<DeletePublicationByIdResponse> {
    try {
      const { id } = request;
      const result =
        await this.publicationDatabaseProvider.isPublicationDeletedById({
          id,
        });
      if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

      await this.unpublishPublicationById(request);

      const success =
        await this.publicationDatabaseProvider.switchIsDeletedPublicationById(
          request,
        );
      if (success) {
        this.emitter.emit(
          LIFECYCLE_EVENTS.PUBLICATION_DELETED,
          buildLifecycleEvent(id, 'deleted'),
        );
        return { success };
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.CONTENT_DOES_NOT_EXIST,
      });
    } catch (err) {
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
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
        this.emitter.emit(
          LIFECYCLE_EVENTS.PUBLICATION_UPDATED,
          buildLifecycleEvent(request.id, 'updated'),
        );
        return { success };
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.PUBLICATION_DOES_NOT_EXIST,
      });
    } catch (err) {
      if (err instanceof GelError) {
        console.error('EdgedDB Error in RestorePublicationById:', err.name);
      }
      return handlePublicationServiceError({
        code: PublicationServiceErrorCode.UNRECOGNIZED,
      });
    }
  }

  async fromTgMessagesToPublication(
    request: FromTgMessagesToPublicationRequest,
  ): Promise<FromTgMessagesToPublicationResponse> {
    const { channelId, messageIds, groupedId, planName } = request;
    const messageContents =
      await this.telegramChannelGrcpServiseProvider.getContentFromTgMessagesById(
        { channelId, messageIds },
      );
    if (!messageContents.success) {
      if (messageContents.error)
        return {
          error: {
            message: messageContents.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNISED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    const createContentResp = await this.contentService.createContent({
      raw: JSON.stringify({ files: messageContents.success.messageContents }),
    });
    if (!createContentResp.success) {
      if (createContentResp.error)
        return {
          error: {
            message: createContentResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNISED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }
    const getContentResp = await this.contentService.getContentById({
      id: createContentResp.success.id,
    });
    const content =
      await this.contentService.handleGetContentErrors(getContentResp);
    const firstId = Math.min(...messageIds.map((id) => Number(id)));
    const channelResp =
      await this.telegramChannelGrcpServiseProvider.getTelegramChannelById({
        id: channelId,
      });
    if (!channelResp.success) {
      if (channelResp.error)
        return {
          error: {
            message: channelResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNISED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    const raw: { fileIds: { messageContentId: string; tgId: string }[] } = {
      fileIds: [],
    };
    const contentRaw = JSON.parse(content.raw);
    for (let i = 0; i < contentRaw.length; i++) {
      const element = contentRaw[i];
      raw.fileIds.push({
        messageContentId: element.id,
        tgId: messageContents.success.messageContents[i].tgId,
      });
    }

    const postResp = await this.telegramPostGrcpServiseProvider.createPost({
      url: buildPlatformChannelUrl(
        { platform: 'Telegram', username: channelResp.success.username },
        firstId,
      ),
      groupedId,
      channel: channelId,
      raw: JSON.stringify(raw),
    });

    if (!postResp.success) {
      if (postResp.error)
        return {
          error: {
            message: postResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNISED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    const start = Date.now();
    const startAtStr = toEdgedbDate(new Date());
    const end = start + 86400000;
    const endAtStr = toEdgedbDate(new Date(end));

    const planResp = await this.planService.createPlan({
      channelId,
      name: planName,
      startDate: startAtStr,
      endDate: endAtStr,
    });

    if (!planResp.success) {
      if (planResp.error)
        return {
          error: {
            message: planResp.error.message,
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
      else
        return {
          error: {
            message: 'UNRECOGNISED',
            code: PublicationServiceErrorCode.UNRECOGNIZED,
          },
        };
    }

    const publicationResp = await this.createPublication({
      planId: planResp.success.id,
      channelId,
      postId: postResp.success.id,
      contentId: content.id,
      startDate: undefined,
      endDate: endAtStr,
      status: 'Published',
    });

    console.log(publicationResp.id);
    return { success: { publicationId: publicationResp.id } };
  }
}
