import {
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  GetTelegramChannelsByAccountRequest,
  GetTelegramChannelsByAccountResponse,
  GetTelegramChannelsByAppIdRequest,
  GetTelegramChannelsByAppIdResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
  CreateTelegramChannelsRequest,
  CreateTelegramChannelsResponse,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelByIdResponse,
} from './channel.pb';
import { parseGRPCResponse } from '../../common/helpers';

@Injectable()
export class TelegramChannelService implements OnModuleInit {
  private telegramChannelGRPCService: TelegramChannelServiceController;

  constructor(
    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramChannelClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.telegramChannelGRPCService =
      this.telegramChannelClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );
  }

  async createTelegramChannels(
    request: CreateTelegramChannelsRequest,
  ): Promise<CreateTelegramChannelsResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.createTelegramChannels(request),
    );
    if (success) {
      return { success };
    } else if (error) {
    }
    throw new BadRequestException();
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequest,
  ): Promise<GetTelegramChannelByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelById(request),
    );
    if (success) {
      return { success };
    } else if (error) {
    }
    throw new BadRequestException();
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequest,
  ): Promise<GetTelegramChannelsByAccountResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelsByAccount(request),
    );
    if (success) {
      return { success };
    } else if (error) {
    }
    throw new BadRequestException();
  }

  async getTelegramChannelsByAppId(
    request: GetTelegramChannelsByAppIdRequest,
  ): Promise<GetTelegramChannelsByAppIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelsByAppId(request),
    );
    if (success) {
      return { success };
    } else if (error) {
    }
    throw new BadRequestException();
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.updateTelegramChannelById(request),
    );
    if (success) {
      return { success };
    } else if (error) {
    }
    throw new BadRequestException();
  }
}
