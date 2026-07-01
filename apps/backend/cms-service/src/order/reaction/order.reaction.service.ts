import {
  GetTelegramAppByIdRequest,
  GetTelegramAppByIdSuccessResponse,
  TELEGRAM_APP_SERVICE_NAME,
  TelegramAppServiceController,
} from '@kvads/proto/target/telegram/app.pb';
import {
  CheckReactionResponse,
  GetTelegramChannelByIdSuccessResponse,
  TELEGRAM_CHANNEL_SERVICE_NAME,
  TelegramChannelServiceController,
} from '@kvads/proto/target/telegram/channel.pb';
import {
  TELEGRAM_POST_SERVICE_NAME,
  TelegramPostServiceController,
} from '@kvads/proto/target/telegram/post.pb';
import { Inject, Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { SchedulerRegistry } from '@nestjs/schedule';
import { firstValueFrom, Observable } from 'rxjs';

import { PublicationService } from '../../publication';
import { PublicationActionOrderDatabaseProvider } from '../provider';
import { fromEdgedbDatetoUTC } from '../../common/helpers';

/**
 * OrderReactionService — telegram reaction infrastructure for emoji orders.
 *
 * Owns: telegramChannel, telegramApp, telegramPost gRPC clients and
 * SchedulerRegistry. Provides reaction check/resend, telegram entity
 * resolution, and user execution monitoring.
 */
@Injectable()
export class OrderReactionService {
  private telegramChannelGRPCService: TelegramChannelServiceController;
  private telegramAppGRPCService: TelegramAppServiceController;
  private telegramPostGRPCService: TelegramPostServiceController;

  async onModuleInit() {
    this.telegramChannelGRPCService =
      this.telegramChannelClient.getService<TelegramChannelServiceController>(
        TELEGRAM_CHANNEL_SERVICE_NAME,
      );
    this.telegramAppGRPCService =
      this.telegramAppClient.getService<TelegramAppServiceController>(
        TELEGRAM_APP_SERVICE_NAME,
      );
    this.telegramPostGRPCService =
      this.telegramPostClient.getService<TelegramPostServiceController>(
        TELEGRAM_POST_SERVICE_NAME,
      );
  }

  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
    private readonly publicationService: PublicationService,
    private schedulerRegistry: SchedulerRegistry,
    @Inject(TELEGRAM_CHANNEL_SERVICE_NAME)
    private telegramChannelClient: ClientGrpc,
    @Inject(TELEGRAM_APP_SERVICE_NAME) private telegramAppClient: ClientGrpc,
    @Inject(TELEGRAM_POST_SERVICE_NAME) private telegramPostClient: ClientGrpc,
  ) {}

  addResender(telegramAppId: string) {
    const interval = setInterval(async () => {
      await this.checkUserOrderExecutions(telegramAppId);
    }, 5000);
    this.schedulerRegistry.addInterval(telegramAppId, interval);
  }

  private async initResendersOnExistingtelegramAppIds() {
    const usersResp = await this.telegramAppGRPCService.getAllTelegramAppIds(
      {},
    );
    if (usersResp instanceof Observable) {
      const users = await firstValueFrom(usersResp);
      if (users.success) {
        for (const _appId of users.success.appIds) {
          try {
            //this.addResender(appId);
          } catch (e) {
            console.log('onModuleInit.addResender::', e.message);
          }
        }
      }
    }
  }

  private async getEmojisList(): Promise<string[]> {
    const emojisResp = await this.telegramChannelGRPCService.getEmojisList({});
    if (emojisResp instanceof Observable) {
      const emojisList = await firstValueFrom(emojisResp);
      return emojisList.emojis;
    }
    throw new Error('getEmojisList::internal error');
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdRequest,
  ): Promise<GetTelegramAppByIdSuccessResponse> {
    const { id } = request;

    const response = await this.telegramAppGRPCService.getTelegramAppById({
      id,
    });

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (!error && success) {
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  async getTelegramChannelById(request: {
    id: string;
  }): Promise<GetTelegramChannelByIdSuccessResponse> {
    const { id } = request;
    const response =
      await this.telegramChannelGRPCService.getTelegramChannelById({
        id,
      });

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (!error && success) {
        return success;
      }
      throw new Error();
    }
    throw new Error();
  }

  async sendReaction(postId: string, emoji: string): Promise<void> {
    const resp = await this.telegramChannelGRPCService.sendReaction({
      postId,
      emoji,
    });
    if (resp instanceof Observable) {
      await firstValueFrom(resp);
    }
  }

  async isOrderedPostReactedByUser(
    postId: string,
    emoji: string,
  ): Promise<boolean> {
    const resp = await this.telegramChannelGRPCService.checkReaction({
      postId,
      emoji,
    });
    let checkResult: CheckReactionResponse;
    if (resp instanceof Observable) {
      checkResult = await firstValueFrom(resp);
    } else {
      checkResult = resp;
    }
    if (!checkResult.success) {
      if (checkResult.error) throw new Error(checkResult.error.message);
      throw new Error('isOrderedPostReactedByUser::UNRECOGNIZED');
    }
    return checkResult.success.isReacted;
  }

  async checkUserOrderExecutions(telegramAppId: string): Promise<void> {
    const orderExecutions =
      await this.database.getPublicationEmojisOrderExecutionsByTelegramAppId({
        telegramAppId,
      });
    for (const orderExecution of orderExecutions) {
      const orderId = orderExecution.orderId;
      if (orderId != null) {
        await this.resendReaction({ telegramAppId, orderId });
      }
    }
  }

  async resendReaction({
    telegramAppId,
    orderId,
  }: {
    telegramAppId: string;
    orderId: string;
  }): Promise<void> {
    const order = await this.database.getPublicationEmojisOrderById({
      id: orderId,
    });
    if (!order) {
      throw new Error('resendReaction::order not exist');
    }
    if (order.expireDate && Date.now() >= fromEdgedbDatetoUTC(order.expireDate))
      return;
    const emoji = order.emoji.emoji;
    const publication = await this.publicationService.getPublicationById({
      id: order.publicationId,
    });
    const postId = publication.postId;
    if (!postId) {
      throw new Error('resendReaction::publication of order has no posts');
    }
    const isPostReacted = await this.isOrderedPostReactedByUser(postId, emoji);
    if (!isPostReacted) {
      const resp = await this.telegramChannelGRPCService.sendReaction({
        postId,
        emoji: order.emoji.emoji,
      });
      if (resp instanceof Observable) {
        await firstValueFrom(resp);
      }
    } else {
      console.log(
        'resendReaction::user: ' +
          telegramAppId +
          ' has reacted on telegram post: ' +
          postId +
          ' ordered in ' +
          orderId,
      );
    }
  }
}
