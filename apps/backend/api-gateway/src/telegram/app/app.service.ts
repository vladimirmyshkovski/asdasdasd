import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdSuccessResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
  UpdateTelegramAppSuccessResponse,
} from '@proto/telegram/app.pb';
import {
  CreateTelegramAppInputDto,
  CreateTelegramAppOutputDto,
  DeactivateByIdInputDto,
  DeactivateByIdOutputDto,
  GetAdminedPublicChannelsByIdInputDto,
  GetAdminedPublicChannelsByIdOutputDto,
  GetTelegramAppByIdInputDto,
  GetTelegramAppByIdOutputDto,
  GetTelegramAppsByAccountInputDto,
  GetTelegramAppsByAccountOutputDto,
  GetTelegramAppsCountByAccountInputDto,
  GetTelegramAppsCountByAccountOutputDto,
  SendCodeByIdInputDto,
  SendCodeByIdOutputDto,
  VerifyCodeByIdInputDto,
  VerifyCodeByIdOutputDto,
} from './dtos';
import {
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
} from '@proto/telegram/channel.pb';
import {
  ClassLoggerDecorator as Logger,
  parseGRPCResponse,
} from '@kvads/common-module';
import { unwrapTelegramAppResponse } from './app.helper';
import { getTelegramServiceError } from '../telegram-error.helper';

@Injectable()
@Logger()
export class TelegramAppService implements OnModuleInit {
  private telegramAppGRPCService: TelegramAppServiceController;
  private telegramChannelGRPCService: TelegramChannelServiceController;

  constructor(
    @Inject(TELEGRAM_APP_SERVICE_NAME) private telegramAppClient: ClientGrpc,
    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramChannelClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.telegramAppGRPCService =
      this.telegramAppClient.getService<TelegramAppServiceController>(
        TELEGRAM_APP_SERVICE_NAME,
      );
    this.telegramChannelGRPCService =
      this.telegramChannelClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );
  }

  async createTelegramApp(
    request: CreateTelegramAppInputDto,
  ): Promise<CreateTelegramAppOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.createTelegramApp(request),
    );
    return unwrapTelegramAppResponse<CreateTelegramAppOutputDto>(response);
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.getTelegramAppById(request),
    );
    return unwrapTelegramAppResponse<GetTelegramAppByIdOutputDto>(response);
  }

  async deleteTelegramAppById(
    request: DeleteTelegramAppByIdRequest,
  ): Promise<DeleteTelegramAppByIdSuccessResponse> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.deleteTelegramAppById(request),
    );
    return unwrapTelegramAppResponse<DeleteTelegramAppByIdSuccessResponse>(
      response,
    );
  }

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountInputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.getTelegramAppsByAccount(request),
    );
    const success =
      unwrapTelegramAppResponse<GetTelegramAppsByAccountOutputDto>(response);
    return { apps: success.apps ?? [] };
  }

  async getTelegramAppsCountByAccount(
    request: GetTelegramAppsCountByAccountInputDto,
  ): Promise<GetTelegramAppsCountByAccountOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.getTelegramAppsCountByAccount(request),
    );
    const success =
      unwrapTelegramAppResponse<GetTelegramAppsCountByAccountOutputDto>(
        response,
      );
    return { count: success.count ?? 0 };
  }

  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdInputDto,
  ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramChannelGRPCService.getAdminedPublicChannelsById(request),
    );
    if (response.success) {
      return response.success as unknown as GetAdminedPublicChannelsByIdOutputDto;
    }
    throw getTelegramServiceError(response.error, 'channel');
  }

  async sendCodeById(
    request: SendCodeByIdInputDto,
  ): Promise<SendCodeByIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.sendCodeById(request),
    );
    const success = unwrapTelegramAppResponse<{ sent: boolean }>(response);
    return { ...success, isCodeViaApp: false, phoneCodeHash: '' };
  }

  async verifyCodeById(
    request: VerifyCodeByIdInputDto,
  ): Promise<VerifyCodeByIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.verifyCodeById(request),
    );
    const success =
      unwrapTelegramAppResponse<VerifyCodeByIdOutputDto>(response);
    return { ...success, verified: false };
  }

  async updateTelegramApp(request: {
    id: string;
    organizationId: string;
    phone?: string;
    apiId?: string;
    apiHash?: string;
    password?: string;
  }): Promise<UpdateTelegramAppSuccessResponse> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.updateTelegramApp(request),
    );
    return unwrapTelegramAppResponse<UpdateTelegramAppSuccessResponse>(
      response,
    );
  }

  async deactivateById(
    request: DeactivateByIdInputDto,
  ): Promise<DeactivateByIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.updateTelegramAppById({
        ...request,
        active: false,
      }),
    );
    const success = unwrapTelegramAppResponse<{ id: string }>(response);
    return { ...success, active: false };
  }
}
