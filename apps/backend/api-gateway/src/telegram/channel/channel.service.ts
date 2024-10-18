import {
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreateTelegramChannelsRequest,
  CreateTelegramChannelsResponse,
  DeleteTelegramChannelByIdRequest,
  DeleteTelegramChannelByIdResponse,
  GetMessageHistoryOfChannelByChannelIdRequest,
  GetTelegramChannelByIdRequest,
  GetTelegramChannelByIdResponse,
  GetTelegramChannelsByAccountRequest,
  GetTelegramChannelsByAccountResponse,
  GetTelegramChannelsByAppIdRequest,
  GetTelegramChannelsByAppIdResponse,
  GetTelegramChannelsCountByAccountRequest,
  GetTelegramChannelsCountByAccountResponse,
  MessagesHistoryOfChannelByChannelIdSuccessResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
  UpdateTelegramChannelByIdRequest,
  UpdateTelegramChannelByIdResponse,
} from '@kvads/proto/dist/target/telegram/channel.pb';
import { Observable, firstValueFrom } from 'rxjs';
import { GraphQLError } from 'graphql';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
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
    const response =
      await this.telegramChannelGRPCService.createTelegramChannels(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (response) {
        return { success };
      } else if (error) {
      }
    }
    // const { success, error } = await parseGRPCResponse();
    throw new BadRequestException();
  }

  async getTelegramChannelById(
    request: GetTelegramChannelByIdRequest,
  ): Promise<GetTelegramChannelByIdResponse> {
    const response =
      await this.telegramChannelGRPCService.getTelegramChannelById(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
      }
    }
    throw new BadRequestException();
  }

  async getTelegramChannelsByAccount(
    request: GetTelegramChannelsByAccountRequest,
  ): Promise<GetTelegramChannelsByAccountResponse> {
    try {
      const response =
        await this.telegramChannelGRPCService.getTelegramChannelsByAccount(
          request,
        );
      if (response instanceof Observable) {
        const { success, error } = await firstValueFrom(response);
        if (success) {
          return { success };
        } else if (error) {
        }
      }
      throw new GraphQLError(
        `Error in getTelegramChannelsByAccount: Unknown error`,
      );
    } catch (error) {
      console.error('error in getTelegramChannelsByAccount', error);
      throw new GraphQLError(`Error in getTelegramChannelsByAccount: ${error}`);
    }
  }

  async getTelegramChannelsCountByAccount(
    request: GetTelegramChannelsCountByAccountRequest,
  ): Promise<GetTelegramChannelsCountByAccountResponse> {
    try {
      const response =
        await this.telegramChannelGRPCService.getTelegramChannelsCountByAccount(
          request,
        );
      if (response instanceof Observable) {
        const { success, error } = await firstValueFrom(response);
        if (success) {
          return { success };
        } else if (error) {
        }
      }
      throw new GraphQLError(
        `Error in getTelegramChannelsCountByAccount: Unknown error`,
      );
    } catch (error) {
      console.error('error in getTelegramChannelsCountByAccount', error);
      throw new GraphQLError(
        `Error in getTelegramChannelsCountByAccount: ${error}`,
      );
    }
  }

  async getTelegramChannelsByAppId(
    request: GetTelegramChannelsByAppIdRequest,
  ): Promise<GetTelegramChannelsByAppIdResponse> {
    const response =
      await this.telegramChannelGRPCService.getTelegramChannelsByAppId(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
      }
    }
    throw new BadRequestException();
  }

  async updateTelegramChannelById(
    request: UpdateTelegramChannelByIdRequest,
  ): Promise<UpdateTelegramChannelByIdResponse> {
    const response =
      await this.telegramChannelGRPCService.updateTelegramChannelById(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
      }
    }
    throw new BadRequestException();
  }

  async deleteTelegramChannelById(
    request: DeleteTelegramChannelByIdRequest,
  ): Promise<DeleteTelegramChannelByIdResponse> {
    const response =
      await this.telegramChannelGRPCService.deleteTelegramChannelById(request);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
      }
    }
    throw new BadRequestException();
  }

  async getMessageHistoryOfChannelByChannelId(
    request: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<MessagesHistoryOfChannelByChannelIdSuccessResponse> {
    const response =
      await this.telegramChannelGRPCService.getMessageHistoryOfChannelByChannelId(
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
}
