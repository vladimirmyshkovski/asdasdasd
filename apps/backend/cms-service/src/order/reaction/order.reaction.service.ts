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
import { logger } from '../order.logger';

const resenderName = (organizationId: string, telegramAppId: string) =>
  `order-resender:${organizationId}:${telegramAppId}`;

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

  async onApplicationBootstrap() {
    try {
      await this.initResendersOnExistingTelegramApps();
    } catch (error) {
      logger.error(
        `initResenders:: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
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

  addResender(telegramAppId: string, organizationId: string) {
    const name = resenderName(organizationId, telegramAppId);
    if (this.schedulerRegistry.doesExist('interval', name)) return;
    const interval = setInterval(async () => {
      try {
        await this.checkUserOrderExecutions(telegramAppId, organizationId);
      } catch (error) {
        logger.error(
          `${name} failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }, 5000);
    this.schedulerRegistry.addInterval(name, interval);
  }

  private async initResendersOnExistingTelegramApps() {
    const executions =
      await this.database.getActivePublicationEmojisOrderExecutionActors();
    for (const [telegramAppId, organizationId] of executions) {
      this.addResender(telegramAppId, organizationId);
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
    organizationId: string;
  }): Promise<GetTelegramChannelByIdSuccessResponse> {
    const { id, organizationId } = request;
    const { success, error } = await parseGRPCResponse(
      this.telegramChannelGRPCService.getTelegramChannelById({
        id,
        organizationId,
      }),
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

  async checkUserOrderExecutions(
    telegramAppId: string,
    organizationId: string,
  ): Promise<void> {
    const orderExecutions =
      await this.database.getPublicationEmojisOrderExecutionsByTelegramAppId({
        telegramAppId,
        organizationId,
      });
    for (const orderExecution of orderExecutions) {
      const orderId = orderExecution.orderId;
      if (orderId != null) {
        await this.resendReaction({
          telegramAppId,
          orderId,
          organizationId,
        });
      }
    }
    if (orderExecutions.length === 0) {
      const name = resenderName(organizationId, telegramAppId);
      if (this.schedulerRegistry.doesExist('interval', name)) {
        this.schedulerRegistry.deleteInterval(name);
      }
    }
  }

  async resendReaction({
    telegramAppId,
    orderId,
    organizationId,
  }: {
    telegramAppId: string;
    orderId: string;
    organizationId: string;
  }): Promise<void> {
    const order = await this.database.getPublicationEmojisOrderById({
      id: orderId,
      organizationId,
    });
    if (!order) {
      throw new Error('resendReaction::order not exist');
    }
    if (order.expireDate && Date.now() >= fromEdgedbDatetoUTC(order.expireDate))
      return;
    const emoji = order.emoji.emoji;
    const publication = await this.publicationService.getPublicationById({
      id: order.publicationId,
      organizationId,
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
