import { Controller } from '@nestjs/common';
import {
  CreateTelegramPostRequest,
  CreateTelegramPostResponse,
  GetTelegramPostByIdRequest,
  GetTelegramPostByIdResponse,
  TelegramPostServiceController,
  TelegramPostServiceControllerMethods,
  UpdateTelegramPostByIdRequest,
  UpdateTelegramPostByIdResponse,
} from './post.pb';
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
    return await this.postService.updateTelegramPostById(request);
  }
}
