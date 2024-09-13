import { Injectable } from '@nestjs/common';
import { TelegramPostDatabaseProvider } from './provider';
import { TelegramPostServiceErrorCode } from '@kvads/proto/dist/target/telegram/post.pb';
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
  GetTelegramPostsCountByChannelIdRequestDto,
  GetTelegramPostsCountByChannelIdResponseDto,
} from './dto/getTelegramPostsCountByChannelId.dto';

@Injectable()
export class TelegramPostService {
  constructor(
    private readonly postDatabaseProvider: TelegramPostDatabaseProvider, //private readonly tgstatService: TGStatService, // @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async createTelegramPost(
    request: CreateTelegramPostRequestDto,
  ): Promise<CreateTelegramPostResponseDto> {
    //console.log(JSON.parse(request.raw));
    const raw = JSON.parse(request.raw);
    const success = await this.postDatabaseProvider.createTelegramPost({
      ...request,
      raw: {},
    });
    for (const element of raw.fileIds) {
      await this.postDatabaseProvider.createTelegramMessage({
        messageContentId: element.messageContentId,
        tgId: element.tgId,
        postId: success.id,
      });
    }
    return { success };
    //return { success: { id: request.channel } };
  }

  async getTelegramPostById(
    request: GetTelegramPostByIdRequestDto,
  ): Promise<GetTelegramPostByIdResponseDto> {
    const success = await this.postDatabaseProvider.getTelegramPostById({
      ...request,
    });

    const msgs = await this.postDatabaseProvider.getTelegramMessageByPostId({
      postId: request.id,
    });
    if (success) {
      // console.log(success.raw);
      return {
        success: {
          ...success,
          channel: success.channel.id,
          messages: msgs,
          raw: JSON.stringify(msgs),
          groupedId: String(success.groupedId),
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
      raw: JSON.parse(request.raw),
    });
    if (success) {
      for (const element of request.messages) {
        await this.postDatabaseProvider.updateTelegramMessageById({
          id: element.id,
          messageContentId: element.messageContentId,
          tgId: element.tgId,
          postId: success.id,
        });
      }
      return {
        success: {
          id: success.id,
        },
      };
    } else {
      return {
        error: {
          code: TelegramPostServiceErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async deleteTelegramPostById(
    request: DeleteTelegramPostByIdRequestDto,
  ): Promise<DeleteTelegramPostByIdResponseDto> {
    console.log('deleteTelegramPostById request', request);
    const result = await this.postDatabaseProvider.getTelegramPostById({
      id: request.id,
    });
    if (!result)
      return {
        error: {
          code: TelegramPostServiceErrorCode.POST_DOES_NOT_EXIST,
          message: 'post does not exist',
        },
      };

    this.postDatabaseProvider.deleteTelegramMessageByTelegramPostId({
      postId: request.id,
    });

    const success = await this.postDatabaseProvider.deleteTelegramPostById({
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
          code: TelegramPostServiceErrorCode.POST_DOES_NOT_EXIST,
          message: 'post does not exist',
        },
      };
    }
  }

  async getTelegramPostsCountByChannelId(
    request: GetTelegramPostsCountByChannelIdRequestDto,
  ): Promise<GetTelegramPostsCountByChannelIdResponseDto> {
    const res =
      await this.postDatabaseProvider.getTelegramPostsCountByChannelId({
        channelId: request.id,
      });
    return {
      success: {
        count: res.count,
      },
    };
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
