import { Injectable } from '@nestjs/common';
import { TelegramPostDatabaseProvider } from './provider';
import {
  GetTelegramPostByIdRequest,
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
      console.log(success.raw);
      return {
        success: {
          ...success,
          channel: success.channel.id,
          raw: JSON.stringify(success.raw),
        },
      };
    } else {
      throw Error();
    }
  }

  async updateTelegramPostById(
    request: UpdateTelegramPostByIdRequestDto,
  ): Promise<UpdateTelegramPostByIdResponseDto> {
    const success = await this.postDatabaseProvider.updateTelegramPostById({
      ...request,
      raw: JSON.parse(request.raw),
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
