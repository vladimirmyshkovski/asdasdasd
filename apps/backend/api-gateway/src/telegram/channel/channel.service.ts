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
import {
  PLAN_SERVICE_NAME,
  PlanServiceController,
} from '@kvads/proto/dist/target/cms/plan.pb';
import { parseGRPCResponse } from '@kvads/common-module';

@Logger()
@Injectable()
export class TelegramChannelService implements OnModuleInit {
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

  async createTelegramChannels(
    request: CreateTelegramChannelsRequest,
  ): Promise<CreateTelegramChannelsResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.createTelegramChannels(request),
    );
    if (success) {
      return { success };
    } else if (error) {
      throw new BadRequestException(error.message);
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
    try {
      const { success, error } = await parseGRPCResponse(
        this.telegramChannelGRPCService.getTelegramChannelsByAccount(request),
      );
      if (success) {
        return { success };
      } else if (error) {
        throw new BadRequestException(error.message);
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
      const { success, error } = await parseGRPCResponse(
        this.telegramChannelGRPCService.getTelegramChannelsCountByAccount(
          request,
        ),
      );
      if (success) {
        return { success };
      } else if (error) {
        throw new BadRequestException(error.message);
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
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelsByAppId(request),
    );

    if (success) {
      return { success };
    } else if (error) {
      throw new BadRequestException(error.message);
    }
    throw new BadRequestException();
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
      throw new BadRequestException(error.message);
    }
    throw new BadRequestException();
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
      throw new BadRequestException(error.message);
    }
    throw new BadRequestException();
  }

  async getMessageHistoryOfChannelByChannelId(
    request: GetMessageHistoryOfChannelByChannelIdRequest,
  ): Promise<MessagesHistoryOfChannelByChannelIdSuccessResponse> {
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getMessageHistoryOfChannelByChannelId(
        request,
      ),
    );
    if (success && !error) {
      return success;
    } else if (error) {
      throw new BadRequestException(error?.message);
    }
    throw new BadRequestException();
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
