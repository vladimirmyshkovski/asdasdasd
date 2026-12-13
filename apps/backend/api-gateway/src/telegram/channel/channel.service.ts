import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreateTelegramChannelRequest,
  CreateTelegramChannelResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetMessagesHistoryOfChannelSuccessResponse,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelByIdResponse,
  GetTelegramChannelsByAccountRequest,
  GetTelegramChannelsByAccountResponse,
  GetTelegramChannelsByAppIdRequest,
  GetTelegramChannelsByAppIdResponse,
  GetTelegramChannelsCountByAccountRequest,
  GetTelegramChannelsCountByAccountResponse,
  SetAdminedPublicChannelsRequest,
  SetAdminedPublicChannelsResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
} from '@proto/telegram/channel.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { PLAN_SERVICE_NAME, PlanServiceController } from '@proto/cms/plan.pb';
import { parseGRPCResponse } from '@kvads/common-module';
import { TelegramAppService } from '../app';
import { getTelegramServiceError } from '../telegram-error.helper';

@Logger()
@Injectable()
export class TelegramChannelService implements OnModuleInit {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
  private telegramChannelClient: ClientGrpc;
  private telegramChannelGRPCService: TelegramChannelServiceController;

  @Inject(PLAN_SERVICE_NAME)
  private planClient: ClientGrpc;
  private planGRPCService: PlanServiceController;

  onModuleInit() {
    this.telegramChannelGRPCService =
      this.telegramChannelClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );

    this.planGRPCService =
      this.planClient.getService<PlanServiceController>(PLAN_SERVICE_NAME);
  }

  async createTelegramChannel(
    request: CreateTelegramChannelRequest,
    organizationId: string,
  ): Promise<CreateTelegramChannelResponse> {
    // Tenant boundary: channel rows inherit their org from the linked app,
    // so reject an app that belongs to another organization before any MTProto
    // work happens.
    await this.telegramAppService.getTelegramAppById({
      id: request.appId,
      organizationId,
    });
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.createTelegramChannel(request),
    );
    if (success) {
      return { success };
    } else if (error) {
      throw getTelegramServiceError(error, 'channel');
    }
    throw getTelegramServiceError(undefined, 'channel');
  }

  /**
   * Stores channels the app's bot already admins. Nothing is created on
   * Telegram: `accessHash`/`channelId` arrive from the admined list.
   */
  async setAdminedPublicChannels(
    request: SetAdminedPublicChannelsRequest,
  ): Promise<SetAdminedPublicChannelsResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.setAdminedPublicChannels(request),
    );
    if (success) {
      return { success };
    }
    throw getTelegramServiceError(error, 'channel');
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequest,
  ): Promise<GetTelegramChannelByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelById(request),
    );
    if (success) {
      return { success };
    }
    throw getTelegramServiceError(error, 'channel');
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequest,
  ): Promise<GetTelegramChannelsByAccountResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelsByAccount(request),
    );
    if (success) {
      return { success };
    }
    throw getTelegramServiceError(error, 'channel');
  }

  async getTelegramChannelsCountByAccount(
    request: GetTelegramChannelsCountByAccountRequest,
  ): Promise<GetTelegramChannelsCountByAccountResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelsCountByAccount(
        request,
      ),
    );
    if (success) {
      return { success };
    }
    throw getTelegramServiceError(error, 'channel');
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
      throw getTelegramServiceError(error, 'channel');
    }
    throw getTelegramServiceError(undefined, 'channel');
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.updateTelegramChannelById(request),
    );
    if (success && !error) {
      return { success };
    } else if (error) {
      throw getTelegramServiceError(error, 'channel');
    }
    throw getTelegramServiceError(undefined, 'channel');
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.deleteTelegramChannelById(request),
    );
    if (success && !error) {
      return { success };
    } else if (error) {
      throw getTelegramServiceError(error, 'channel');
    }
    throw getTelegramServiceError(undefined, 'channel');
  }

  async getMessageHistoryOfChannelByChannelId(
    request: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<GetMessagesHistoryOfChannelSuccessResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getMessageHistoryOfChannelByChannelId(
        request,
      ),
    );
    if (success && !error) {
      return success;
    } else if (error) {
      throw getTelegramServiceError(error, 'channel');
    }
    throw getTelegramServiceError(undefined, 'channel');
  }

  async getPlansByChannelId(request: { channelId: string }) {
    const { channelId } = request;
    const { success, error } = await parseGRPCResponse(
      this.planGRPCService.getPlansByChannelId({ channelId }),
    );
    if (success && !error) {
      return success;
    }
  }
}
