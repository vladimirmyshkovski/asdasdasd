import { Controller } from '@nestjs/common';
import {
  CreateTelegramChannelErrorResponse_ErrorCode,
  TelegramChannelServiceController,
  TelegramChannelServiceControllerMethods,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
} from './channel.pb';
import {
  CreateTelegramChannelRequestDto,
  CreateTelegramChannelResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
} from './dto';
import { TelegramChannelService } from './channel.service';

@Controller()
@TelegramChannelServiceControllerMethods()
export class TelegramChannelController
  implements TelegramChannelServiceController
{
  constructor(private readonly service: TelegramChannelService) {}

  async createTelegramChannel(
    request: CreateTelegramChannelRequestDto,
  ): Promise<CreateTelegramChannelResponseDto> {
    return await this.service.createTelegramChannel(request);
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequestDto,
  ): Promise<GetTelegramChannelByIdResponseDto> {
    return await this.service.getTelegramChannelById(request);
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    return await this.service.getTelegramChannelsByAccount(request);
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    return await this.service.updateTelegramChannelsById(request);
  }
}
