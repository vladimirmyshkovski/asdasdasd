import { Injectable } from '@nestjs/common';
import {
  GetPublicationEmojisOrderExecutionByIdSuccessResponse,
  GetPublicationEmojisOrderExecutionsByActorResponse,
} from '@kvads/proto/target/cms/order/order.pb';

import type {
  CreatePublicationJoinsOrderExecutionArgs,
  CreatePublicationJoinsOrderExecutionReturns,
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
} from '../../../edgeql/queries';

import { PublicationActionOrderDatabaseProvider } from '../provider';

function nullToUndefined<T>(obj: T): T {
  return JSON.parse(
    JSON.stringify(obj, (_k, v) => (v === null ? undefined : v)),
  );
}

/**
 * OrderLifecycleService — pure DB CRUD layer for publication action orders.
 *
 * Owns: PublicationActionOrderDatabaseProvider only.
 * Owns: nullToUndefined transform used by executions-by-telegram-app lookup.
 * No gRPC, no scheduling, no orchestration — every method delegates to the
 * database provider (with one optional null→undefined transform).
 *
 * Methods kept here (13):
 * - Joins: createExecution, getOrderById, getExecutionById, getExecutionsByTelegramAppId
 * - Views: createOrder, createExecution, getOrderById, getExecutionById, getExecutionsByTelegramAppId
 * - Emojis: getOrderById, getExecutionById, getExecutionsByTelegramAppId (with transform), hasUserExecutedOrder
 *
 * Orchestrator methods that combine this service with PublicationService +
 * OrderPaymentService + OrderReactionService live in PublicationActionOrderService.
 */
@Injectable()
export class OrderLifecycleService {
  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
  ) {}

  // Joins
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

  // Views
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

  // Emojis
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
        ) as unknown as GetPublicationEmojisOrderExecutionByIdSuccessResponse[],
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
