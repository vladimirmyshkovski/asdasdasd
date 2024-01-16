import { Injectable } from '@nestjs/common';
//import { TGStatService } from '@kvads/tgstat-module/lib';
import { PostDatabaseProvider } from './providers/db.provider';
import {
  CreatePostRequest,
  CreatePostResponse,
  GetPostByIdErrorResponse_ErrorCode,
  GetPostByIdRequest,
  GetPostByIdResponse,
  UpdatePostByIdErrorResponse_ErrorCode,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
} from './post.pb';

@Injectable()
export class PostService {
  constructor(
    private readonly postDatabaseProvider: PostDatabaseProvider, //private readonly tgstatService: TGStatService, // @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async createPost(request: CreatePostRequest): Promise<CreatePostResponse> {
    const success = await this.postDatabaseProvider.createPost({
      ...request,
    });
    return { success };
  }

  async getPostById(request: GetPostByIdRequest): Promise<GetPostByIdResponse> {
    const success = await this.postDatabaseProvider.getPostById({
      ...request,
    });
    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: GetPostByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  async updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    const success = await this.postDatabaseProvider.updatePostById({
      ...request,
    });
    if (success) {
      return { success: success };
    } else {
      return {
        error: {
          code: UpdatePostByIdErrorResponse_ErrorCode.UNRECOGNIZED,
          message: 'unknown error',
        },
      };
    }
  }

  /*
  async getPostInfo(id: string): Promise<GetPostInfoSuccessResponseDto> {
    const key = `postInfo:${id}`;
    const ttl = 1000;
    const postInfo: GetPostInfoSuccessResponseDto = await this.cacheManager.get(
      key,
    );
    if (postInfo) {
      return postInfo;
    } else {
      const data = await this.tgstatService.getPostInfo({ postId: id });
      const value = data.response;
      await this.cacheManager.set(key, value, ttl);
      return value;
    }
  }

  async getPostStat(id: string): Promise<GetPostStatSuccessResponseDto> {
    const key = `postStat:${id}`;
    const ttl = 1000;
    const postStat: GetPostStatSuccessResponseDto = await this.cacheManager.get(
      key,
    );
    if (postStat) {
      return postStat;
    } else {
      const data = await this.tgstatService.getPostStat({ postId: id });
      const value = data.response;
      await this.cacheManager.set(key, value, ttl);
      return value;
    }
  }
  async createPost(payload: CreatePostInputDto): Promise<CreatePostOutputDto> {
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
            return await createPost(this.$edgedb.client, payload);
          } else if (message.error) {
          }
        }),
      );
    } else {
      if (message.success) {
        payload.externalId = message.success.messageId.toString();
        return await createPost(this.$edgedb.client, payload);
      } else if (message.error) {
      }
    }
  }
  */
}
