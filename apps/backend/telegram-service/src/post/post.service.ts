import { Injectable } from '@nestjs/common';
import { TelegramPostDatabaseProvider } from './provider';
import {
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  GetTelegramPostByIdErrorResponse_ErrorCode,
  GetTelegramPostByIdRequest,
  GetTelegramPostByIdResponse,
  UpdateTelegramPostByIdErrorResponse_ErrorCode,
  UpdateTelegramPostByIdRequest,
  UpdateTelegramPostByIdResponse,
} from './post.pb';

@Injectable()
export class TelegramPostService {
  constructor(
    private readonly postDatabaseProvider: TelegramPostDatabaseProvider, //private readonly tgstatService: TGStatService, // @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async createTelegramPost(
    request: CreateTelegramPostRequest,
  ): Promise<CreateTelegramPostResponse> {
    const success = await this.postDatabaseProvider.createTelegramPost({
      ...request,
    });
    return { success };
  }

  async getTelegramPostById(
    request: GetTelegramPostByIdRequest,
  ): Promise<GetTelegramPostByIdResponse> {
    const success = await this.postDatabaseProvider.getTelegramPostById({
      ...request,
    });
    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: GetTelegramPostByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async updateTelegramPostById(
    request: UpdateTelegramPostByIdRequest,
  ): Promise<UpdateTelegramPostByIdResponse> {
    const success = await this.postDatabaseProvider.updateTelegramPostById({
      ...request,
    });
    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: UpdateTelegramPostByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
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
