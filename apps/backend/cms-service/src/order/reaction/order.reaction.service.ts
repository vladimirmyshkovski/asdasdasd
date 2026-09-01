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

import { parseGRPCResponse } from '@kvads/common-module';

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
    // T2.3 Phase 1c: getAllTelegramAppIds now requires organizationId.
    // cms-service is a single-tenant service and never had a per-tenant
    // context here. The body is currently a no-op (addResender commented
    // out) — catch errors so we don't crash on startup while Phase 2
    // designs proper org-scoping for cross-service admin calls.
    try {
      const users = await parseGRPCResponse(
        this.telegramAppGRPCService.getAllTelegramAppIds({}),
      );
      if (users.success) {
        for (const _appId of users.success.appIds) {
          try {
            //this.addResender(appId);
          } catch (e) {
            console.log('onModuleInit.addResender::', e.message);
          }
        }
      }
    } catch (e) {
      console.log(
        'onModuleInit.initResenders: skipped — getAllTelegramAppIds requires organizationId (T2.3 Phase 1c). Phase 2 will plumb tenant context. Err:',
        e?.message,
      );
    }
  }

  private async getEmojisList(): Promise<string[]> {
    const emojisList = await parseGRPCResponse(
      this.telegramChannelGRPCService.getEmojisList({}),
    );
    return emojisList.emojis;
  }

  async getTelegramAppById(
    request: GetTelegramAppByIdRequest,
  ): Promise<GetTelegramAppByIdSuccessResponse> {
    const { id, organizationId } = request;

    const { success, error } = await parseGRPCResponse(
      this.telegramAppGRPCService.getTelegramAppById({
        id,
        organizationId,
      }),
    );

    if (!error && success) {
      return success;
    }
    throw new Error();
  }

  async getTelegramChannelById(request: {
    id: string;
  }): Promise<GetTelegramChannelByIdSuccessResponse> {
    const { id } = request;
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelById({ id }),
    );

    if (!error && success) {
      return success;
    }
    throw new Error();
  }

  async sendReaction(postId: string, emoji: string): Promise<void> {
    await parseGRPCResponse(
      this.telegramChannelGRPCService.sendReaction({ postId, emoji }),
    );
  }

  async isOrderedPostReactedByUser(
    postId: string,
    emoji: string,
  ): Promise<boolean> {
    const checkResult = await parseGRPCResponse<CheckReactionResponse>(
      this.telegramChannelGRPCService.checkReaction({ postId, emoji }),
    );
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
      await parseGRPCResponse(
        this.telegramChannelGRPCService.sendReaction({
          postId,
          emoji: order.emoji.emoji,
        }),
      );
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
