import { Controller } from '@nestjs/common';
import {
  CreateTelegramAppRequest,
  CreateTelegramAppResponse,
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdResponse,
  GetAllTelegramAppIdsRequest,
  GetAllTelegramAppIdsResponse,
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdResponse,
  GetTelegramAppsByAccountRequest,
  GetTelegramAppsByAccountResponse,
  GetTelegramAppsCountByAccountRequest,
  GetTelegramAppsCountByAccountResponse,
  SendCodeByIdRequest,
  SendCodeByIdResponse,
  SetTelegramAppConnectionStateRequest,
  SetTelegramAppConnectionStateResponse,
  TelegramAppServiceController,
  TelegramAppServiceControllerMethods,
  UpdateTelegramAppByIdRequest,
  UpdateTelegramAppByIdResponse,
  UpdateTelegramAppRequest,
  UpdateTelegramAppResponse,
  VerifyCodeByIdRequest,
  VerifyCodeByIdResponse,
} from '@kvads/proto/target/telegram/app.pb';
import { TelegramAppService } from './app.service';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { TelegramProxy } from '../common/decorators/telegram-proxy.decorator';

@Logger()
@Controller()
@TelegramAppServiceControllerMethods()
export class TelegramAppController implements TelegramAppServiceController {
  constructor(private readonly telegramAppService: TelegramAppService) {}

  async createTelegramApp(
    request: CreateTelegramAppRequest,
  ): Promise<CreateTelegramAppResponse> {
    return await this.telegramAppService.createTelegramApp({
      ...request,
    });
  }

  async updateTelegramApp(
    request: UpdateTelegramAppRequest,
  ): Promise<UpdateTelegramAppResponse> {
    return await this.telegramAppService.updateTelegramApp(request);
  }

  async updateTelegramAppById(
    request: UpdateTelegramAppByIdRequest,
  ): Promise<UpdateTelegramAppByIdResponse> {
    return await this.telegramAppService.updateTelegramAppById(request);
  }

  async deleteTelegramAppById(
    request: DeleteTelegramAppByIdRequest,
  ): Promise<DeleteTelegramAppByIdResponse> {
    return await this.telegramAppService.deleteTelegramAppById(request);
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdRequest,
  ): Promise<GetTelegramAppByIdResponse> {
    return await this.telegramAppService.getTelegramAppById(request);
  }

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountRequest,
  ): Promise<GetTelegramAppsByAccountResponse> {
    return await this.telegramAppService.getTelegramAppsByAccount(request);
  }

  async getTelegramAppsCountByAccount(
    request: GetTelegramAppsCountByAccountRequest,
  ): Promise<GetTelegramAppsCountByAccountResponse> {
    return await this.telegramAppService.getTelegramAppsCountByAccount(request);
  }

  @TelegramProxy()
  async sendCodeById(
    request: SendCodeByIdRequest,
  ): Promise<SendCodeByIdResponse> {
    return await this.telegramAppService.sendCodeByAppId(request);
  }

  @TelegramProxy()
  async verifyCodeById(
    request: VerifyCodeByIdRequest,
  ): Promise<VerifyCodeByIdResponse> {
    return await this.telegramAppService.verifyCodeByAppId(request);
  }

  async getAllTelegramAppIds(
    request: GetAllTelegramAppIdsRequest,
  ): Promise<GetAllTelegramAppIdsResponse> {
    return await this.telegramAppService.getAllTelegramAppIds(request);
  }

  async setTelegramAppConnectionState(
    request: SetTelegramAppConnectionStateRequest,
  ): Promise<SetTelegramAppConnectionStateResponse> {
    return await this.telegramAppService.setTelegramAppConnectionState(request);
  }
}
