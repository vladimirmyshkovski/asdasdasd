import { GraphQLError } from 'graphql';
import {
  BadRequestException,
  Logger as CommonLogger,
  ConsoleLogger,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import {
  DeleteTelegramAppByIdRequest,
  DeleteTelegramAppByIdSuccessResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
  TelegramAppServiceErrorCode,
} from '@kvads/proto/src/target/telegram/app.pb';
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
import { logger } from './app.logger';
import {
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
} from '@kvads/proto/src/target/telegram/channel.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Injectable()
@Logger()
export class TelegramAppService implements OnModuleInit {
  private telegramAppGRPCService: TelegramAppServiceController;
  private telegramChannelGRPCService: TelegramChannelServiceController;
  private logger: CommonLogger | ConsoleLogger = logger;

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
    const response = await this.telegramAppGRPCService.createTelegramApp(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);

      if (error) {
        if (
          error.code ===
          TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_HASH_ALREADY_EXISTS
        )
          throw new GraphQLError(`Invalid value in 'apiHash' field`);
        else if (
          error.code ===
          TelegramAppServiceErrorCode.TELEGRAM_APP_WITH_API_ID_ALREADY_EXISTS
        )
          throw new GraphQLError(`Invalid value in 'apiId' field`);
      }

      if (success) {
        return { ...success };
      }
      throw new Error();
    } else {
      throw new Error();
    }
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdInputDto,
  ): Promise<GetTelegramAppByIdOutputDto> {
    const response = await this.telegramAppGRPCService.getTelegramAppById(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
      if (error) {
        this.logger.log('error', error);
        if (
          error.code === TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST
        )
          throw new GraphQLError(``);
      }
    }
    throw new BadRequestException();
  }

  async deleteTelegramAppById(
    request: DeleteTelegramAppByIdRequest,
  ): Promise<DeleteTelegramAppByIdSuccessResponse> {
    const response = await this.telegramAppGRPCService.deleteTelegramAppById(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
      if (error) {
        this.logger.log('error', error);
        if (
          error.code === TelegramAppServiceErrorCode.TELEGRAM_APP_DOES_NOT_EXIST
        )
          throw new GraphQLError(``);
      }
    }
    throw new BadRequestException();
  }

  async getTelegramAppsByAccount(
    request: GetTelegramAppsByAccountInputDto,
  ): Promise<GetTelegramAppsByAccountOutputDto> {
    try {
      const response =
        await this.telegramAppGRPCService.getTelegramAppsByAccount(request);
      if (response instanceof Observable) {
        const { success } = await firstValueFrom(response);
        const apps = success && success.apps ? success.apps : [];
        return { apps };
      } else {
        throw new GraphQLError('ERRRRRROR');
      }
    } catch (error) {
      throw new GraphQLError('ERRRRRROR');
    }
  }

  async getTelegramAppsCountByAccount(
    request: GetTelegramAppsCountByAccountInputDto,
  ): Promise<GetTelegramAppsCountByAccountOutputDto> {
    try {
      const response =
        await this.telegramAppGRPCService.getTelegramAppsCountByAccount(
          request,
        );
      if (response instanceof Observable) {
        const { success, error } = await firstValueFrom(response);
        return { count: success?.count || 0 };
      } else {
        throw new GraphQLError('ERRRRRROR');
      }
    } catch (error) {
      throw new GraphQLError('ERRRRRROR');
    }
  }

  async getAdminedPublicChannelsById(
    request: GetAdminedPublicChannelsByIdInputDto,
  ): Promise<GetAdminedPublicChannelsByIdOutputDto> {
    const response =
      await this.telegramChannelGRPCService.getAdminedPublicChannelsById(
        request,
      );
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      if (success) {
        return success as unknown as GetAdminedPublicChannelsByIdOutputDto;
      }
    }
    throw new BadRequestException();
  }

  /*
  async getChannelInfo(
    request: GetChannelInfoRequest,
  ): Promise<GetChannelInfoSuccessResponse> {
    const response = await this.telegramAppGRPCService.getChannelInfo(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
      throw new Error();
    }
    throw new Error();
  }

  async getMessageHistoryOfChannelByAppId(
    request: GetMessageHistoryOfChannelByAppIdRequest,
  ): Promise<MessagesHistoryOfChannelByAppIdSuccessResponse> {
    const response =
      await this.telegramAppGRPCService.getMessageHistoryOfChannelByAppId(
        request,
      );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);

      if (success) {
        return success;
      }
    }
    throw new Error();
  }

  async getChannelParticipant(
    request: GetChannelParticipantRequest,
  ): Promise<GetChannelParticipantSuccessResponse> {
    const response = await this.telegramAppGRPCService.getChannelParticipant(
      request,
    );
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { ...success };
      }
      throw new Error();
    }
    throw new Error();
  }
  */

  async sendCodeById(
    request: SendCodeByIdInputDto,
  ): Promise<SendCodeByIdOutputDto> {
    const response = await this.telegramAppGRPCService.sendCodeById(request);
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      if (success) {
        return { ...success, isCodeViaApp: false, phoneCodeHash: '' };
      }
      throw new Error();
    } else {
      throw new Error();
    }
  }

  async verifyCodeById(
    request: VerifyCodeByIdInputDto,
  ): Promise<VerifyCodeByIdOutputDto> {
    const response = await this.telegramAppGRPCService.verifyCodeById(request);
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      if (success) {
        return { ...success, verified: false };
      }
      throw new Error();
    } else {
      console.log('request in verifyCodeById after else', request);
      if ('error' in response) {
      }
      if ('success' in response) {
        return { ...response.success, verified: false };
      }
      throw new Error();
    }
  }

  async deactivateById(
    request: DeactivateByIdInputDto,
  ): Promise<DeactivateByIdOutputDto> {
    const response = await this.telegramAppGRPCService.updateTelegramAppById({
      ...request,
      active: false,
    });
    if (response instanceof Observable) {
      const { success } = await firstValueFrom(response);
      if (success) {
        return { ...success, active: false };
      }
      throw new Error();
    } else {
      console.log('request in deactivateById after else', request);
      if ('error' in response) {
      }
      if ('success' in response) {
        return { ...response.success, active: false };
      }
      throw new Error();
    }
  }

  /*
  async updatePostById(
    request: UpdatePostByIdRequest,
  ): Promise<UpdatePostByIdSuccessResponse> {
    const response = await this.telegramAppGRPCService.updatePostById(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      console.log('success in updatePostById', success);
      console.log('error in updatePostById', error);
      if (success) {
        return { ...success };
      }
      throw new Error();
    }
    throw new Error();
  }

  async signInById(
    input: SignInByIdRequest,
  ): Promise<SignInByIdResponse> {
    return parseGRPCResponse(this.telegramAppGRPCService.signInById(input));
  }

  async signInWithPasswordById(
    input: SignInWithPasswordByIdRequest,
  ): Promise<SignInWithPasswordByIdResponse> {
    return parseGRPCResponse(
      this.telegramAppGRPCService.signInWithPasswordById(input),
    );
  }
  */
}
