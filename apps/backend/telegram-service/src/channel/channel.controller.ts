import { Controller } from '@nestjs/common';
import {
  CreateTelegramChannelErrorResponse_ErrorCode,
  GetTelegramChannelByIdErrorResponse_ErrorCode,
  GetTelegramChannelsByAccountErrorResponse_ErrorCode,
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
    request.selected = request.selected === undefined && false; //костыль
    const channel = await this.service.createTelegramChannel(request);
    if (channel) {
      return {
        success: { ...channel },
      };
    }
    return {
      error: {
        message: '',
        code: CreateTelegramChannelErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequestDto,
  ): Promise<GetTelegramChannelByIdResponseDto> {
    const channel = await this.service.getTelegramChannelById(request);
    if (channel) {
      console.log(channel);
      return {
        success: { ...channel, raw: String(channel.raw) },
      };
    }
    return {
      error: {
        message: '',
        code: GetTelegramChannelByIdErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequestDto,
  ): Promise<GetTelegramChannelsByAccountResponseDto> {
    const channels = await this.service.getTelegramChannelsByAccount(request);
    if (channels) {
      return {
        success: { channels },
      };
    }
    return {
      error: {
        message: '',
        code: GetTelegramChannelsByAccountErrorResponse_ErrorCode.UNRECOGNIZED,
      },
    };
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    return await this.service.updateTelegramChannelsById(request);
  }
}
