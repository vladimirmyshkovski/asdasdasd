import { Injectable } from '@nestjs/common';
import { TelegramPostDatabaseProvider } from './provider';
import { TelegramPostServiceErrorCode } from '@kvads/proto/target/telegram/post.pb';
import {
  CreateTelegramPostRequestDto,
  CreateTelegramPostResponseDto,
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
import {
  GetTelegramPostIdsByTgIdsRequestDto,
  GetTelegramPostIdsByTgIdsResponseDto,
} from './dto/getTelegramPostIdsByTgIds.dto';

@Injectable()
export class TelegramPostService {
  constructor(
    private readonly postDatabaseProvider: TelegramPostDatabaseProvider,
  ) {}

  async createTelegramPost(
    request: CreateTelegramPostRequestDto,
  ): Promise<CreateTelegramPostResponseDto> {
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
        organizationId: request.organizationId,
      });
    }
    return { success };
  }

  async getTelegramPostById(request: {
    id: string;
    organizationId?: string;
  }): Promise<GetTelegramPostByIdResponseDto> {
    const success = await this.postDatabaseProvider.getTelegramPostById({
      ...request,
    });

    /*
    const messages =
      await this.postDatabaseProvider.getTelegramMessagesByPostId({
        postId: request.id,
      });
    */
    if (success) {
      return {
        success: {
          ...success,
          channel: success.channel.id,
          // messages,
          raw: JSON.stringify(success.messages),
          groupedId: String(success.groupedId),
        },
      };
    } else {
      throw Error('getTelegramPostById::success was null');
    }
  }

  async deleteTelegramMessagesById(
    ids: string[],
    organizationId: string,
  ): Promise<string[]> {
    const resp: string[] = [];
    for (const id of ids) {
      const success = await this.postDatabaseProvider.deleteTelegramMessageById(
        { id, organizationId },
      );
      if (success) {
        resp.push(success.id);
      }
    }
    return resp;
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
          organizationId: request.organizationId,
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
          message: 'Unknown error',
        },
      };
    }
  }

  async deleteTelegramPostById(
    request: DeleteTelegramPostByIdRequestDto,
  ): Promise<DeleteTelegramPostByIdResponseDto> {
    const result = await this.postDatabaseProvider.getTelegramPostById({
      id: request.id,
      organizationId: request.organizationId,
    });
    if (!result)
      return {
        error: {
          code: TelegramPostServiceErrorCode.POST_DOES_NOT_EXIST,
          message: 'Post does not exist',
        },
      };

    this.postDatabaseProvider.deleteTelegramMessageByTelegramPostId({
      postId: request.id,
      organizationId: request.organizationId,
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
          message: 'Post does not exist',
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
        organizationId: request.organizationId,
      });
    return {
      success: {
        count: res.count,
      },
    };
  }

  /**
   * Posts of a channel that contain the given telegram message ids.
   *
   * Only posts that contain **all** of the given ids are returned: a post of
   * a part of an album is not a duplicate of the whole album.
   */
  async getTelegramPostIdsByTgIds(
    request: GetTelegramPostIdsByTgIdsRequestDto,
  ): Promise<GetTelegramPostIdsByTgIdsResponseDto> {
    const posts = await this.postDatabaseProvider.getTelegramPostIdsByTgIds({
      channelId: request.channelId,
      tgIds: request.tgIds,
      organizationId: request.organizationId,
    });

    const postIds = posts
      .filter((post) =>
        request.tgIds.every((tgId) =>
          post.messages.some((message) => message.tgId === tgId),
        ),
      )
      .map((post) => post.id);

    return { success: { postIds } };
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
            return await createTelegramPost(this.$gel.client, payload);
          } else if (message.error) {
          }
        }),
      );
    } else {
      if (message.success) {
        payload.externalId = message.success.messageId.toString();
        return await createTelegramPost(this.$gel.client, payload);
      } else if (message.error) {
      }
    }
  }
  */
}
