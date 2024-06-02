import {
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import { parseGRPCResponse } from '../../common/helpers';
import {
  SignInByAppIdRequest,
  SignInByAppIdResponse,
  SignInWithPasswordByAppIdRequest,
  SignInWithPasswordByAppIdResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from './app.pb';
import {
  CreateTelegramAppInputDto,
  CreateTelegramAppOutputDto,
  GetAdminedPublicChannelsByAppIdInputDto,
  GetAdminedPublicChannelsByAppIdOutputDto,
  GetTelegramAppByIdInputDto,
  GetTelegramAppByIdOutputDto,
  GetTelegramAppsByAccountInputDto,
  GetTelegramAppsByAccountOutputDto,
} from './dtos';
import { SendCodeByAppIdInputDto, SendCodeByAppIdOutputDto } from './dtos';
import { Auth } from '../../auth/auth.decorators';

@Injectable()
export class TelegramAppService implements OnModuleInit {
  private telegramAppGRPCService: TelegramAppServiceController;

  constructor(
    @Inject(TELEGRAM_APP_SERVICE_NAME) private telegramAppClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.telegramAppGRPCService =
      this.telegramAppClient.getService<TelegramAppServiceController>(
        TELEGRAM_APP_SERVICE_NAME,
      );
  }

  async createTelegramApp(
    request: CreateTelegramAppInputDto,
  ): Promise<CreateTelegramAppOutputDto> {
    const response = await this.telegramAppGRPCService.createTelegramApp(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
      throw new Error();
    } else {
      if (response.success) {
        return { ...response.success };
      }
      throw new Error();
    }
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.getTelegramAppById(request),
    );
    if (response.success) {
      return response.success;
    }
    throw new BadRequestException();
  }

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountInputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto> {
    const response = await this.telegramAppGRPCService.getTelegramAppsByAccount(
      request,
    );
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      return { apps: success ? success.apps : [] };
    } else {
      return { apps: response.success ? response.success.apps : [] };
    }
  }

  async getAdminedPublicChannelsByAppId(
    request: GetAdminedPublicChannelsByAppIdInputDto,
  ): Promise<GetAdminedPublicChannelsByAppIdOutputDto> {
    const response = await parseGRPCResponse(
      this.telegramAppGRPCService.getAdminedPublicChannelsByAppId(request),
    );
    if (response.success) {
      return response.success;
    }
    throw new BadRequestException();
    /*
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
    } else {
      return response;
    }
    */
  }

  async sendCodeByAppId(
    request: SendCodeByAppIdInputDto,
  ): Promise<SendCodeByAppIdOutputDto> {
    const response = await this.telegramAppGRPCService.sendCodeByAppId(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
      throw new Error();
    } else {
      const { success, error } = response;
      if (success) {
        return { ...success };
      }
      throw new Error();
    }
  }

  async signInByAppId(
    input: SignInByAppIdRequest,
  ): Promise<SignInByAppIdResponse> {
    return parseGRPCResponse(this.telegramAppGRPCService.signInByAppId(input));
  }

  async signInWithPasswordByAppId(
    input: SignInWithPasswordByAppIdRequest,
  ): Promise<SignInWithPasswordByAppIdResponse> {
    return parseGRPCResponse(
      this.telegramAppGRPCService.signInWithPasswordByAppId(input),
    );
  }
}
