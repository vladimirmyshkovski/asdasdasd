import { Controller } from '@nestjs/common';
import {
  TelegramChannelServiceController,
  TelegramChannelServiceControllerMethods,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  GetAdminedPublicChannelsByIdRequest,
  GetAdminedPublicChannelsByIdResponse,
  SendMessageInChannelByAppIdRequest,
  SendMessageInChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdResponse,
  GetMessageHistoryOfChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdRequest,
  DeleteMessagesFromChannelByAppIdResponse,
  UpdatePostByIdRequest,
  UpdatePostByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import {
  CreateTelegramChannelsRequestDto,
  CreateTelegramChannelsResponseDto,
  GetTelegramChannelByIdRequestDto,
  GetTelegramChannelByIdResponseDto,
  GetTelegramChannelsByAccountRequestDto,
  GetTelegramChannelsByAccountResponseDto,
  GetTelegramChannelsByAppIdRequestDto,
  GetTelegramChannelsByAppIdResponseDto,
  GetTelegramChannelsCountByAccountRequestDto,
  GetTelegramChannelsCountByAccountResponseDto,
  SendMessageInChannelByAppIdRequestDto,
  UpdatePostByIdRequestDto,
} from './dto';
import { TelegramChannelService } from './channel.service';

@Controller()
@TelegramChannelServiceControllerMethods()
export class TelegramChannelController
  implements TelegramChannelServiceController
{
  constructor(private readonly service: TelegramChannelService) {}

  async createTelegramChannels(
    request: CreateTelegramChannelsRequestDto,
  ): Promise<CreateTelegramChannelsResponseDto> {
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

  async getTelegramChannelsCountByAccount(
    request: GetTelegramChannelsCountByAccountRequestDto,
  ): Promise<GetTelegramChannelsCountByAccountResponseDto> {
    return await this.service.getTelegramChannelsCountByAccount(request);
  }

  async getTelegramChannelsByAppId(
    request: GetTelegramChannelsByAppIdRequestDto,
  ): Promise<GetTelegramChannelsByAppIdResponseDto> {
    return await this.service.getTelegramChannelsByAppId(request);
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    return await this.service.updateTelegramChannelsById(request);
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    return await this.service.deleteTelegramChannelsById(request);
  }

  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdRequest,
  ): Promise<GetAdminedPublicChannelsByIdResponse> {
    return await this.service.getAdminedPublicChannelsById(request);
  }

  async sendMessageInChannelByAppId(
    request: SendMessageInChannelByAppIdRequest,
  ): Promise<SendMessageInChannelByAppIdResponse> {
    return await this.service.sendMessageToChannelsByAppId(
      new SendMessageInChannelByAppIdRequestDto(request),
    );
  }

  async getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ): Promise<GetMessageHistoryOfChannelByAppIdResponse> {
    return await this.service.getMessageHistoryOfChannelByAppId(request);
  }

  async deleteMessagesFromChannelByAppId(
    request: DeleteMessagesFromChannelByAppIdRequest,
  ): Promise<DeleteMessagesFromChannelByAppIdResponse> {
    return await this.service.deleteMessagesFromChannelByAppId(request);
  }

  async updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdResponse> {
    return await this.service.updatePostById(
      new UpdatePostByIdRequestDto(request),
    );
  }
}
