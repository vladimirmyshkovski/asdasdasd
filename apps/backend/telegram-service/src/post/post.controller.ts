import { Controller } from '@nestjs/common';
import {
  DeleteTelegramPostByIdRequest,
  DeleteTelegramPostByIdResponse,
  GetTelegramPostIdsByTgIdsRequest,
  GetTelegramPostIdsByTgIdsResponse,
  GetTelegramPostsCountByChannelIdRequest,
  GetTelegramPostsCountByChannelIdResponse,
  TelegramPostServiceController,
  TelegramPostServiceControllerMethods,
  UpdateTelegramPostByIdRequest,
  UpdateTelegramPostByIdResponse,
} from '@kvads/proto/target/telegram/post.pb';
import { TelegramPostService } from './post.service';
import {
  CreateTelegramPostRequestDto,
  CreateTelegramPostResponseDto,
  GetTelegramPostByIdRequestDto,
  GetTelegramPostByIdResponseDto,
} from './dto';

@Controller()
@TelegramPostServiceControllerMethods()
export class TelegramPostController implements TelegramPostServiceController {
  constructor(private readonly postService: TelegramPostService) {}

  async createTelegramPost(
    request: CreateTelegramPostRequestDto,
  ): Promise<CreateTelegramPostResponseDto> {
    return await this.postService.createTelegramPost(request);
  }

  async getTelegramPostById(
    request: GetTelegramPostByIdRequestDto,
  ): Promise<GetTelegramPostByIdResponseDto> {
    return await this.postService.getTelegramPostById(request);
  }

  async updateTelegramPostById(
    request: UpdateTelegramPostByIdRequest,
  ): Promise<UpdateTelegramPostByIdResponse> {
    return await this.postService.updateTelegramPostById({
      ...request,
      messages: [],
    });
  }

  async deleteTelegramPostById(
    request: DeleteTelegramPostByIdRequest,
  ): Promise<DeleteTelegramPostByIdResponse> {
    return await this.postService.deleteTelegramPostById({
      ...request,
    });
  }

  async getTelegramPostsCountByChannelId(
    request: GetTelegramPostsCountByChannelIdRequest,
  ): Promise<GetTelegramPostsCountByChannelIdResponse> {
    return await this.postService.getTelegramPostsCountByChannelId({
      ...request,
    });
  }

  async getTelegramPostIdsByTgIds(
    request: GetTelegramPostIdsByTgIdsRequest,
  ): Promise<GetTelegramPostIdsByTgIdsResponse> {
    return await this.postService.getTelegramPostIdsByTgIds({
      ...request,
    });
  }
}
