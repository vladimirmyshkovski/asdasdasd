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
import { resolveTreasuryAccountId } from './payment/treasury';
import { OrderReactionService } from './reaction/order.reaction.service';
import { OrderLifecycleService } from './lifecycle/order.lifecycle.service';
import { requireOrganizationId } from '../common/require-organization-id';
import { assertDateRange, parseIsoDate } from '../common/validation';
import { CmsServiceError } from '@kvads/common-module';
import type {
  CancelPublicationOrderRequest,
  CancelPublicationOrderExecutionRequest,
  UpdatePublicationOrderExecutionRequest,
  UpdatePublicationOrderRequest,
} from '@kvads/proto/target/cms/order/order.pb';
import { calculateOrderAmount } from './order.amount';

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
    assertDateRange(request.startDate, request.endDate);
    const organizationId = requireOrganizationId(request);
    const treasuryAccountId = resolveTreasuryAccountId();
    const replay = await this.findReplayedOrder(
      request.idempotencyKey,
      organizationId,
    );
    if (replay) return replay;

    const { value, currencyId } =
      await this.orderPaymentService.getPaymentAmountById({
        id: request.amountId,
      });
    const amount = calculateOrderAmount(value, request.count);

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

    if (balance < amount) {
      throw new Error('Not enough balance');
    }
    if (!currencyId) {
      throw new Error('Payment amount has no currency');
    }
    const { id: amountId } = await this.orderPaymentService.createPaymentAmount(
      amount,
      currencyId,
    );

    let created: { id: string };
    try {
      created = await this.database.createPublicationJoinsOrder(request);
    } catch (error) {
      const raced = await this.findReplayedOrder(
        request.idempotencyKey,
        organizationId,
      );
      if (raced) return raced;
      throw error;
    }

    await this.chargeOrRollback(created.id, organizationId, () =>
      this.orderPaymentService.createPaymentOperation({
        amountId,
        from: organizationId,
        to: treasuryAccountId,
      }),
    );

    this.emitter.emit(
      LIFECYCLE_EVENTS.ORDER_CREATED,
      buildLifecycleEvent(created.id, 'created'),
    );
    return created;
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    assertDateRange(request.startDate, request.endDate);
    const organizationId = requireOrganizationId(request);
    const treasuryAccountId = resolveTreasuryAccountId();
    const replay = await this.findReplayedOrder(
      request.idempotencyKey,
      organizationId,
    );
    if (replay) return replay;

    const { value, currencyId } =
      await this.orderPaymentService.getPaymentAmountById({
        id: request.amountId,
      });
    const amount = calculateOrderAmount(value, request.count);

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

    if (balance < amount) {
      throw new Error('Not enough balance');
    }
    if (!currencyId) {
      throw new Error('Payment amount has no currency');
    }
    const { id: amountId } = await this.orderPaymentService.createPaymentAmount(
      amount,
      currencyId,
    );

    let created: { id: string };
    try {
      created = await this.database.createPublicationEmojisOrder(request);
    } catch (error) {
      const raced = await this.findReplayedOrder(
        request.idempotencyKey,
        organizationId,
      );
      if (raced) return raced;
      throw error;
    }

    await this.chargeOrRollback(created.id, organizationId, () =>
      this.orderPaymentService.createPaymentOperation({
        amountId,
        from: organizationId,
        to: treasuryAccountId,
      }),
    );

    this.emitter.emit(
      LIFECYCLE_EVENTS.ORDER_CREATED,
      buildLifecycleEvent(created.id, 'created'),
    );
    return created;
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    assertDateRange(request.startDate, request.endDate);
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

      const amount = calculateOrderAmount(value, 1);
      if (balance < amount) {
        throw new Error('Not enough balance');
      }
      if (!currencyId) {
        throw new Error('Payment amount has no currency');
      }
      const { id: amountId } =
        await this.orderPaymentService.createPaymentAmount(amount, currencyId);
      const operation = await this.orderPaymentService.createPaymentOperation({
        amountId,
        from: organizationId,
        to: app.organizationId,
      });
      if (!operation.id) {
        throw new Error('Payment operation was not created');
      }
      await this.orderReactionService.sendReaction(postId, order.emoji.emoji);
      this.orderReactionService.addResender(
        request.telegramAppId,
        organizationId,
      );
      return this.database.createPublicationEmojisOrderExecution(request);
    }
    throw new Error('Order not found');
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
    assertDateRange(request.startDate, request.endDate);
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
    assertDateRange(request.startDate, request.endDate);
    const organizationId = requireOrganizationId(request);
    const replay = await this.findReplayedOrder(
      request.idempotencyKey,
      organizationId,
    );
    if (replay) return replay;

    let created: { id: string };
    try {
      created =
        await this.orderLifecycleService.createPublicationViewsOrder(request);
    } catch (error) {
      const raced = await this.findReplayedOrder(
        request.idempotencyKey,
        organizationId,
      );
      if (raced) return raced;
      throw error;
    }
    this.emitter.emit(
      LIFECYCLE_EVENTS.ORDER_CREATED,
      buildLifecycleEvent(created.id, 'created'),
    );
    return created;
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    assertDateRange(request.startDate, request.endDate);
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

  // ===== Idempotency =====

  /**
   * A retried create carries the same `idempotencyKey`; returning the order
   * already stored for it keeps the retry from charging the payer twice.
   */
  private async findReplayedOrder(
    idempotencyKey: string | null | undefined,
    organizationId: string,
  ): Promise<{ id: string } | null> {
    if (!idempotencyKey) return null;
    const existing =
      await this.database.getPublicationActionOrderByIdempotencyKey({
        idempotencyKey,
        organizationId,
      });
    return existing ? { id: existing.id } : null;
  }

  /**
   * The order row is written before the charge, so a failed charge must not
   * leave a free order behind. A failed rollback is logged, not thrown: the
   * original payment error is what the caller needs to see.
   */
  private async chargeOrRollback(
    orderId: string,
    organizationId: string,
    charge: () => Promise<{ id?: string }>,
  ): Promise<void> {
    try {
      const operation = await charge();
      if (!operation.id) {
        throw new Error('Payment operation was not created');
      }
    } catch (error) {
      try {
        await this.database.deletePublicationActionOrderById({
          id: orderId,
          organizationId,
        });
      } catch (rollbackError) {
        this.logger.error(
          `Failed to roll back order ${orderId} after a payment error`,
          rollbackError instanceof Error ? rollbackError.stack : undefined,
        );
      }
      throw error;
    }
  }

  async hasUserExecutedOrder(
    request: GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  ): Promise<boolean> {
    return this.orderLifecycleService.hasUserExecutedOrder(request);
  }

  // ===== Generic update/cancel =====

  private resolveSchedule(
    current: { startDate: string; endDate: string },
    patch: { startDate?: string | null; endDate?: string | null },
  ): { startDate: string; endDate: string } {
    const patchStart = patch.startDate?.trim();
    const patchEnd = patch.endDate?.trim();
    const start = patchStart ? parseIsoDate(patchStart, 'start') : undefined;
    const end = patchEnd ? parseIsoDate(patchEnd, 'end') : undefined;
    const startDate = start ?? new Date(current.startDate);
    const endDate = end ?? new Date(current.endDate);
    if (startDate.getTime() >= endDate.getTime()) {
      throw new CmsServiceError({
        code: 'INVALID_START_DATE',
        message: 'Start date must be before end date',
      });
    }
    return {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };
  }

  async updatePublicationOrder(
    request: UpdatePublicationOrderRequest,
  ): Promise<{ id: string }> {
    const organizationId = requireOrganizationId(request);
    const current = await this.database.getPublicationActionOrderById({
      id: request.id,
      organizationId,
    });
    if (!current) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order ${request.id} not found`,
      });
    }
    if (current.status === 'Canceled' || current.status === 'Completed') {
      throw new CmsServiceError({
        code: 'INVALID_STATUS',
        message: `Order ${request.id} is ${current.status} and cannot be updated`,
      });
    }
    const schedule = this.resolveSchedule(current, request);
    const updated = await this.database.updatePublicationOrder({
      id: request.id,
      organizationId,
      ...schedule,
    });
    if (!updated) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order ${request.id} not found`,
      });
    }
    return { id: updated.id };
  }

  async cancelPublicationOrder(
    request: CancelPublicationOrderRequest,
  ): Promise<{ id: string; status: string }> {
    const organizationId = requireOrganizationId(request);
    const current = await this.database.getPublicationActionOrderById({
      id: request.id,
      organizationId,
    });
    if (!current) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order ${request.id} not found`,
      });
    }
    if (current.status === 'Completed') {
      throw new CmsServiceError({
        code: 'INVALID_STATUS',
        message: `Completed order ${request.id} cannot be canceled`,
      });
    }
    if (current.status === 'Canceled') {
      return { id: current.id, status: 'Canceled' };
    }
    const updated = await this.database.cancelPublicationOrder({
      id: request.id,
      organizationId,
    });
    if (!updated) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order ${request.id} not found`,
      });
    }
    return { id: updated.id, status: 'Canceled' };
  }

  async updatePublicationOrderExecution(
    request: UpdatePublicationOrderExecutionRequest,
  ): Promise<{ id: string }> {
    const organizationId = requireOrganizationId(request);
    const current = await this.database.getPublicationActionOrderExecutionById({
      id: request.id,
      organizationId,
    });
    if (!current) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order execution ${request.id} not found`,
      });
    }
    if (current.status === 'Canceled' || current.status === 'Completed') {
      throw new CmsServiceError({
        code: 'INVALID_STATUS',
        message: `Order execution ${request.id} is ${current.status} and cannot be updated`,
      });
    }
    const telegramAppId =
      request.actor?.actorId?.trim() || current.actor?.actorId;
    if (!telegramAppId) {
      throw new CmsServiceError({
        code: 'INVALID_ID',
        message: 'Execution actor is required',
      });
    }
    const schedule = this.resolveSchedule(current, request);
    const updated = await this.database.updatePublicationOrderExecution({
      id: request.id,
      organizationId,
      telegramAppId,
      ...schedule,
    });
    if (!updated) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order execution ${request.id} not found`,
      });
    }
    return { id: updated.id };
  }

  async cancelPublicationOrderExecution(
    request: CancelPublicationOrderExecutionRequest,
  ): Promise<{ id: string; status: string }> {
    const organizationId = requireOrganizationId(request);
    const current = await this.database.getPublicationActionOrderExecutionById({
      id: request.id,
      organizationId,
    });
    if (!current) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order execution ${request.id} not found`,
      });
    }
    if (current.status === 'Completed') {
      throw new CmsServiceError({
        code: 'INVALID_STATUS',
        message: `Completed order execution ${request.id} cannot be canceled`,
      });
    }
    if (current.status === 'Canceled') {
      return { id: current.id, status: 'Canceled' };
    }
    const updated = await this.database.cancelPublicationOrderExecution({
      id: request.id,
      organizationId,
    });
    if (!updated) {
      throw new CmsServiceError({
        code: 'DOES_NOT_EXIST',
        message: `Order execution ${request.id} not found`,
      });
    }
    return { id: updated.id, status: 'Canceled' };
  }
}
