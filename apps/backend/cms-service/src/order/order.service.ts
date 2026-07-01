import { Injectable } from '@nestjs/common';
import {
  GetPublicationEmojisOrderExecutionByIdSuccessResponse,
  GetPublicationEmojisOrderExecutionsByActorResponse,
} from '@kvads/proto/target/cms/order/order.pb';

function nullToUndefined<T>(obj: T): T {
  return JSON.parse(
    JSON.stringify(obj, (_k, v) => (v === null ? undefined : v)),
  );
}

import type {
  CreatePublicationEmojisOrderArgs,
  CreatePublicationEmojisOrderExecutionArgs,
  CreatePublicationEmojisOrderReturns,
  CreatePublicationJoinsOrderArgs,
  CreatePublicationJoinsOrderExecutionArgs,
  CreatePublicationJoinsOrderExecutionReturns,
  CreatePublicationJoinsOrderReturns,
  CreatePublicationViewsOrderArgs,
  CreatePublicationViewsOrderExecutionArgs,
  CreatePublicationViewsOrderExecutionReturns,
  GetPublicationEmojisOrderByIdArgs,
  GetPublicationEmojisOrderByIdReturns,
  GetPublicationEmojisOrderExecutionByIdArgs,
  GetPublicationEmojisOrderExecutionByIdReturns,
  GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  GetPublicationJoinsOrderByIdArgs,
  GetPublicationJoinsOrderByIdReturns,
  GetPublicationJoinsOrderExecutionByIdArgs,
  GetPublicationJoinsOrderExecutionByIdReturns,
  GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns,
  GetPublicationViewsOrderByIdArgs,
  GetPublicationViewsOrderByIdReturns,
  GetPublicationViewsOrderExecutionByIdArgs,
  GetPublicationViewsOrderExecutionByIdReturns,
  GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  GetPublicationViewsOrdersExecutionByTelegramAppIdReturns,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
} from '@edgeql/queries';
import { PublicationService } from '../publication';

import { logger } from './order.logger';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { OrderPaymentService } from './payment/order.payment.service';
import { OrderReactionService } from './reaction/order.reaction.service';

@Injectable()
export class PublicationActionOrderService {
  private logger = logger;

  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
    private readonly publicationService: PublicationService,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly orderReactionService: OrderReactionService,
  ) {}

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    // Get Amount
    const { value, currencyId } =
      await this.orderPaymentService.getPaymentAmountById({
        id: request.amountId,
      });
    const amount = Number(value) * request.count;

    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
    });

    // accountData.
    const { organizationId } =
      await this.orderReactionService.getTelegramChannelById({
        id: channelId || '',
      });

    // Get Balance
    const { balance } = await this.orderPaymentService.getBalanceByAccount({
      organizationId,
    });

    if (balance >= amount) {
      if (currencyId) {
        const { id: amountId } =
          await this.orderPaymentService.createPaymentAmount(
            amount,
            currencyId,
          );
        const operation = await this.orderPaymentService.createPaymentOperation(
          {
            amountId,
            from: organizationId,
            to: organizationId,
          },
        );
        if (operation.id) {
          return this.database.createPublicationJoinsOrder(request);
        }
      }
      throw new Error('Not enought balance');
    }
    throw new Error('Not enought balance');
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return this.database.createPublicationJoinsOrderExecution(request);
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdArgs,
  ): Promise<GetPublicationJoinsOrderByIdReturns> {
    return this.database.getPublicationJoinsOrderById(request);
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdArgs,
  ): Promise<GetPublicationJoinsOrderExecutionByIdReturns> {
    return this.database.getPublicationJoinsOrderExecutionById(request);
  }

  async getPublicationJoinsOrdersExecutionByTelegramAppId(
    request: GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns> {
    return this.database.getPublicationJoinsOrdersExecutionByTelegramAppId(
      request,
    );
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return this.database.createPublicationViewsOrder(request);
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return this.database.createPublicationViewsOrderExecution(request);
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdArgs,
  ): Promise<GetPublicationViewsOrderByIdReturns> {
    return this.database.getPublicationViewsOrderById(request);
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdArgs,
  ): Promise<GetPublicationViewsOrderExecutionByIdReturns> {
    return this.database.getPublicationJoinsOrderExecutionById(request);
  }

  async getPublicationViewsOrdersExecutionByTelegramAppId(
    request: GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationViewsOrdersExecutionByTelegramAppIdReturns> {
    return this.database.getPublicationViewsOrdersExecutionByTelegramAppId(
      request,
    );
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    // Get Amount
    const { value, currencyId } =
      await this.orderPaymentService.getPaymentAmountById({
        id: request.amountId,
      });
    const amount = Number(value) * request.count;
    // Get Publication .
    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
    });

    // accountData.
    const { organizationId } =
      await this.orderReactionService.getTelegramChannelById({
        id: channelId || '',
      });

    // Get Balance
    const { balance } = await this.orderPaymentService.getBalanceByAccount({
      organizationId,
    });

    if (balance >= amount) {
      if (currencyId) {
        const { id: amountId } =
          await this.orderPaymentService.createPaymentAmount(
            amount,
            currencyId,
          );
        const operation = await this.orderPaymentService.createPaymentOperation(
          {
            amountId,
            from: organizationId,
            to: organizationId,
          },
        );
        if (operation.id) {
          return this.database.createPublicationEmojisOrder(request);
        }
      }
      throw new Error('Not enought balance');
    }
    throw new Error('Not enought balance');
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    // Get Order By `orderId`
    const order = await this.getPublicationEmojisOrderById({
      id: request.orderId,
    });
    if (order) {
      // Get Amount by `amountId`
      const { value, currencyId } =
        await this.orderPaymentService.getPaymentAmountById({
          id: order.amountId,
        });
      console.log('value', value);
      console.log('currencyId', currencyId);

      // Get Publication
      const { channelId, postId } =
        await this.publicationService.getPublicationById({
          id: order.publicationId,
        });

      if (!channelId) {
        throw new Error(
          'createPublicationEmojisOrderExecution::channels not added',
        );
      }

      if (!postId) {
        throw new Error(
          'createPublicationEmojisOrderExecution::publication has no posts',
        );
      }

      // Get Telegram Channel By `channelId`
      const { organizationId } =
        await this.orderReactionService.getTelegramChannelById({
          id: channelId || '',
        });
      console.log('organizationId', organizationId);

      // Get Telegram App By `id`
      console.log('request', request);
      const app = await this.orderReactionService.getTelegramAppById({
        id: request.telegramAppId,
      });
      console.log('app', app);

      // Get Balance
      const { balance } = await this.orderPaymentService.getBalanceByAccount({
        organizationId,
      });
      console.log('balance', balance);

      if (balance >= value) {
        if (currencyId) {
          const { id: amountId } =
            await this.orderPaymentService.createPaymentAmount(
              value,
              currencyId,
            );
          await this.orderReactionService.sendReaction(
            postId,
            order.emoji.emoji,
          );
          this.orderReactionService.addResender(request.telegramAppId);
          const outcomeOperation =
            await this.orderPaymentService.createPaymentOperation({
              amountId,
              from: organizationId,
              to: organizationId,
            });
          const incomeOperation =
            await this.orderPaymentService.createPaymentOperation({
              amountId,
              from: app.organizationId,
              to: app.organizationId,
            });
          if (outcomeOperation.id && incomeOperation.id) {
            return this.database.createPublicationEmojisOrderExecution(request);
          }
        }
        throw new Error('Not enought balance');
      }
    }
    throw new Error('Not enought balance');
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdArgs,
  ): Promise<GetPublicationEmojisOrderByIdReturns> {
    return this.database.getPublicationEmojisOrderById(request);
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return this.database.getPublicationEmojisOrderExecutionById(request);
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionsByActorResponse> {
    const executions =
      await this.database.getPublicationEmojisOrderExecutionsByTelegramAppId(
        request,
      );
    return {
      success: {
        executions: nullToUndefined(
          executions,
        ) as GetPublicationEmojisOrderExecutionByIdSuccessResponse[],
      },
    };
  }

  async hasUserExecutedOrder(
    request: GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  ): Promise<boolean> {
    const resp =
      await this.database.getPublicationEmojisOrderExecutionByOrderAndApp(
        request,
      );
    if (!resp) return false;
    else return true;
  }
}
