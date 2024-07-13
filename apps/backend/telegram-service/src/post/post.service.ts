import { Injectable } from '@nestjs/common';
import { TelegramPostDatabaseProvider } from './provider';
import {
  DeleteTelegramPostByIdErrorResponse_ErrorCode,
  GetTelegramPostByIdRequest,
  RestoreTelegramPostByIdErrorResponse_ErrorCode,
  UpdateTelegramPostByIdErrorResponse_ErrorCode,
  UpdateTelegramPostByIdRequest,
  UpdateTelegramPostByIdResponse,
} from './post.pb';
import {
  CreateTelegramPostRequestDto,
  CreateTelegramPostResponseDto,
  GetTelegramPostByIdRequestDto,
  GetTelegramPostByIdResponseDto,
  UpdateTelegramPostByIdRequestDto,
  UpdateTelegramPostByIdResponseDto,
} from './dto';
import {
  DeleteTelegramPostByIdRequestDto,
  DeleteTelegramPostByIdResponseDto,
} from './dto/deleteTelegramPostById.dto';
import {
  RestoreTelegramPostByIdRequestDto,
  RestoreTelegramPostByIdResponseDto,
} from './dto/restoreTelegramPostById.dto';

@Injectable()
export class TelegramPostService {
  constructor(
    private readonly postDatabaseProvider: TelegramPostDatabaseProvider, //private readonly tgstatService: TGStatService, // @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async createTelegramPost(
    request: CreateTelegramPostRequestDto,
  ): Promise<CreateTelegramPostResponseDto> {
    //console.log(JSON.parse(request.raw));
    const success = await this.postDatabaseProvider.createTelegramPost({
      ...request,
      raw: JSON.parse(request.raw),
    });
    return { success };
    //return { success: { id: request.channel } };
  }

  async getTelegramPostById(
    request: GetTelegramPostByIdRequestDto,
  ): Promise<GetTelegramPostByIdResponseDto> {
    const success = await this.postDatabaseProvider.getTelegramPostById({
      ...request,
    });

    if (success) {
      // console.log(success.raw);
      return {
        success: {
          ...success,
          channel: success.channel.id,
          raw: JSON.stringify(success.raw),
        },
      };
    } else {
      throw Error('getTelegramPostById::success was null');
    }
  }

  async updateTelegramPostById(
    request: UpdateTelegramPostByIdRequestDto,
  ): Promise<UpdateTelegramPostByIdResponseDto> {
    const success = await this.postDatabaseProvider.updateTelegramPostById({
      ...request,
      // raw: JSON.parse(request.raw),
    });
    if (success) {
      return {
        success: {
          channel: request.channel,
          url: request.url,
          id: success.id,
        },
      };
    } else {
      return {
        error: {
          code: UpdateTelegramPostByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async deleteTelegramPostById(
    request: DeleteTelegramPostByIdRequestDto,
  ): Promise<DeleteTelegramPostByIdResponseDto> {
    const result = await this.postDatabaseProvider.isTelegramPostDeletedById({
      id: request.id,
    });
    if (!result || result.isDeleted)
      return {
        error: {
          code: DeleteTelegramPostByIdErrorResponse_ErrorCode.POST_DOES_NOT_EXIST,
          message: 'post does not exist',
        },
      };

    // const post = await this.getTelegramPostById({ id: request.id });
    // if (!post.success) {
    //   if (!post.error) {
    //     return {
    //       error: {
    //         code: DeleteTelegramPostByIdErrorResponse_ErrorCode.UNRECOGNIZED,
    //         message: 'unrecognized error',
    //       },
    //     };
    //   }
    //   return {
    //     error: {
    //       code: DeleteTelegramPostByIdErrorResponse_ErrorCode.POST_DOES_NOT_EXIST,
    //       message: post.error.message,
    //     },
    //   };
    // }

    // const postData = JSON.parse(post.success.raw);
    // const messageIds: number[] = [];
    // if (postData.singleMessageId !== undefined) {
    //   messageIds.push(Number(postData.singleMessageId));
    // } else {
    //   for (const message of postData.fileIds) {
    //     messageIds.push(Number(message.id));
    //   }
    // }
    // this.telegramAppService.deleteMessagesFromChannelByAppId({
    //   appId: '',
    //   channelId: post.success.channel,
    //   messageIds: [Number(postData.singleMessageId)],
    // });

    const success =
      await this.postDatabaseProvider.switchIsDeletedTelegramPostById({
        ...request,
      });
    if (success) {
      return {
        success: {
          id: request.id,
        },
      };
    } else {
      return {
        error: {
          code: DeleteTelegramPostByIdErrorResponse_ErrorCode.POST_DOES_NOT_EXIST,
          message: 'post does not exist',
        },
      };
    }
  }

  async restoreTelegramPostById(
    request: RestoreTelegramPostByIdRequestDto,
  ): Promise<RestoreTelegramPostByIdResponseDto> {
    const result = await this.postDatabaseProvider.isTelegramPostDeletedById({
      id: request.id,
    });
    if (result && !result.isDeleted)
      return {
        error: {
          code: RestoreTelegramPostByIdErrorResponse_ErrorCode.POST_IS_NOT_DELETED,
          message: 'post is not deleted',
        },
      };

    const success =
      await this.postDatabaseProvider.switchIsDeletedTelegramPostById({
        ...request,
      });
    if (success) {
      return {
        success: {
          id: request.id,
        },
      };
    } else {
      return {
        error: {
          code: RestoreTelegramPostByIdErrorResponse_ErrorCode.POST_DOES_NOT_EXIST,
          message: 'post does not exist',
        },
      };
    }
  }

  /*
  async getTelegramPostInfo(id: string): Promise<GetTelegramPostInfoSuccessResponseDto> {
    const key = `postInfo:${id}`;
    const ttl = 1000;
    const postInfo: GetTelegramPostInfoSuccessResponseDto = await this.cacheManager.get(
      key,
    );
    if (postInfo) {
      return postInfo;
    } else {
      const data = await this.tgstatService.getTelegramPostInfo({ postId: id });
      const value = data.response;
      await this.cacheManager.set(key, value, ttl);
      return value;
    }
  }

  async getTelegramPostStat(id: string): Promise<GetTelegramPostStatSuccessResponseDto> {
    const key = `postStat:${id}`;
    const ttl = 1000;
    const postStat: GetTelegramPostStatSuccessResponseDto = await this.cacheManager.get(
      key,
    );
    if (postStat) {
      return postStat;
    } else {
      const data = await this.tgstatService.getTelegramPostStat({ postId: id });
      const value = data.response;
      await this.cacheManager.set(key, value, ttl);
      return value;
    }
  }
  async createTelegramPost(payload: CreateTelegramPostInputDto): Promise<CreateTelegramPostOutputDto> {
    const message = await this.messageGRPCService.telegramBotSend({
      chatId: '',
      text: '',
      replyMarkup: '',
      photo: '',
    });
    if (message instanceof Observable) {
      message.pipe(
        map(async (message) => {
          if (message.success) {
            payload.externalId = message.success.messageId.toString();
            return await createTelegramPost(this.$edgedb.client, payload);
          } else if (message.error) {
          }
        }),
      );
    } else {
      if (message.success) {
        payload.externalId = message.success.messageId.toString();
        return await createTelegramPost(this.$edgedb.client, payload);
      } else if (message.error) {
      }
    }
  }
  */
}
