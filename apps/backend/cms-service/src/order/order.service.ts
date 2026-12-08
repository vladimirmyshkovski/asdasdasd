import { EventEmitter2 } from '@nestjs/event-emitter';
import { Injectable } from '@nestjs/common';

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
} from '../../edgeql/queries';
import { PublicationService } from '../publication';
import { LIFECYCLE_EVENTS, buildLifecycleEvent } from '../lifecycle';

import { logger } from './order.logger';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { OrderPaymentService } from './payment/order.payment.service';
import { OrderReactionService } from './reaction/order.reaction.service';
import { OrderLifecycleService } from './lifecycle/order.lifecycle.service';
import { requireOrganizationId } from '../common/require-organization-id';

@Injectable()
export class PublicationActionOrderService {
  private logger = logger;

  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
    private readonly publicationService: PublicationService,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly orderReactionService: OrderReactionService,
    private readonly orderLifecycleService: OrderLifecycleService,
    private readonly emitter: EventEmitter2,
  ) {}

  // ===== Orchestrators (combine Payment + Reaction + Publication + DB) =====

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    const organizationId = requireOrganizationId(request);
    const { value, currencyId } =
      await this.orderPaymentService.getPaymentAmountById({
        id: request.amountId,
      });
    const amount = Number(value) * request.count;

    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
      organizationId,
    });

    // Scoped lookup rejects a channel owned by another organization.
    await this.orderReactionService.getTelegramChannelById({
      id: channelId || '',
      organizationId,
    });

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
          const created =
            await this.database.createPublicationJoinsOrder(request);
          this.emitter.emit(
            LIFECYCLE_EVENTS.ORDER_CREATED,
            buildLifecycleEvent(created.id, 'created'),
          );
          return created;
        }
      }
      throw new Error('Not enough balance');
    }
    throw new Error('Not enough balance');
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    const organizationId = requireOrganizationId(request);
    const { value, currencyId } =
      await this.orderPaymentService.getPaymentAmountById({
        id: request.amountId,
      });
    const amount = Number(value) * request.count;

    const { channelId } = await this.publicationService.getPublicationById({
      id: request.publicationId,
      organizationId,
    });

    // Scoped lookup rejects a channel owned by another organization.
    await this.orderReactionService.getTelegramChannelById({
      id: channelId || '',
      organizationId,
    });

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
          const created =
            await this.database.createPublicationEmojisOrder(request);
          this.emitter.emit(
            LIFECYCLE_EVENTS.ORDER_CREATED,
            buildLifecycleEvent(created.id, 'created'),
          );
          return created;
        }
      }
      throw new Error('Not enough balance');
    }
    throw new Error('Not enough balance');
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    const organizationId = requireOrganizationId(request);
    const order =
      await this.orderLifecycleService.getPublicationEmojisOrderById({
        id: request.orderId,
        organizationId,
      });
    if (order) {
      const { value, currencyId } =
        await this.orderPaymentService.getPaymentAmountById({
          id: order.amountId,
        });

      const { channelId, postId } =
        await this.publicationService.getPublicationById({
          id: order.publicationId,
          organizationId,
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

      // Scoped lookup rejects a channel owned by another organization.
      await this.orderReactionService.getTelegramChannelById({
        id: channelId || '',
        organizationId,
      });

      const app = await this.orderReactionService.getTelegramAppById({
        id: request.telegramAppId,
        organizationId,
      });

      const { balance } = await this.orderPaymentService.getBalanceByAccount({
        organizationId,
      });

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
          this.orderReactionService.addResender(
            request.telegramAppId,
            organizationId,
          );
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
        throw new Error('Not enough balance');
      }
    }
    throw new Error('Not enough balance');
    // if (
    //   await this.hasUserExecutedOrder({
    //     telegramAppId: request.telegramAppId,
    //     orderId: request.orderId,
    //   })
    // )
    //   throw new Error(
    //     'createPublicationEmojisOrderExecution::execution for this user exist',
    //   );
    /////////////////////////////////////////////////////////////////////////////////////
    /*
    const order = await this.getPublicationEmojisOrderById({
      id: request.orderId,
    });
    if (!order) {
      throw new Error('createPublicationEmojisOrderExecution::order not exist');
    }
    const publbication = await this.publicationService.getPublicationById({
      id: order.publicationId,
    });

    const channelId = publbication.channelId;
    if (!channelId) {
      throw new Error(
        'createPublicationEmojisOrderExecution::channels not added',
      );
    }

    const postId = publbication.postId;
    if (!postId) {
      throw new Error(
        'createPublicationEmojisOrderExecution::publication has no posts',
      );
    }

    const resp = await this.telegramChannelGRPCService.sendReaction({
      postId,
      emoji: order.emoji.emoji,
    });
    if (resp instanceof Observable) {
      const respValue = await firstValueFrom(resp);
      this.addResender(request.telegramAppId);
      return this.database.createPublicationEmojisOrderExecution(request);
    } else throw new Error('UNRECOGNIZED');
    */
  }

  // ===== Joins CRUD (delegated) =====

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return this.orderLifecycleService.createPublicationJoinsOrderExecution(
      request,
    );
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdArgs,
  ): Promise<GetPublicationJoinsOrderByIdReturns> {
    return this.orderLifecycleService.getPublicationJoinsOrderById(request);
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdArgs,
  ): Promise<GetPublicationJoinsOrderExecutionByIdReturns> {
    return this.orderLifecycleService.getPublicationJoinsOrderExecutionById(
      request,
    );
  }

  async getPublicationJoinsOrdersExecutionByTelegramAppId(
    request: GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns> {
    return this.orderLifecycleService.getPublicationJoinsOrdersExecutionByTelegramAppId(
      request,
    );
  }

  // ===== Views CRUD (delegated) =====

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    const created =
      await this.orderLifecycleService.createPublicationViewsOrder(request);
    this.emitter.emit(
      LIFECYCLE_EVENTS.ORDER_CREATED,
      buildLifecycleEvent(created.id, 'created'),
    );
    return created;
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return this.orderLifecycleService.createPublicationViewsOrderExecution(
      request,
    );
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdArgs,
  ): Promise<GetPublicationViewsOrderByIdReturns> {
    return this.orderLifecycleService.getPublicationViewsOrderById(request);
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdArgs,
  ): Promise<GetPublicationViewsOrderExecutionByIdReturns> {
    return this.orderLifecycleService.getPublicationViewsOrderExecutionById(
      request,
    );
  }

  async getPublicationViewsOrdersExecutionByTelegramAppId(
    request: GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationViewsOrdersExecutionByTelegramAppIdReturns> {
    return this.orderLifecycleService.getPublicationViewsOrdersExecutionByTelegramAppId(
      request,
    );
  }

  // ===== Emojis CRUD (delegated) =====

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdArgs,
  ): Promise<GetPublicationEmojisOrderByIdReturns> {
    return this.orderLifecycleService.getPublicationEmojisOrderById(request);
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return this.orderLifecycleService.getPublicationEmojisOrderExecutionById(
      request,
    );
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
  ) {
    return this.orderLifecycleService.getPublicationEmojisOrderExecutionsByTelegramAppId(
      request,
    );
  }

  async hasUserExecutedOrder(
    request: GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  ): Promise<boolean> {
    return this.orderLifecycleService.hasUserExecutedOrder(request);
  }
}
