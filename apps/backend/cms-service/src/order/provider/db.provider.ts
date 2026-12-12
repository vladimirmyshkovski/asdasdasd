import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createPublicationViewsOrder,
  createPublicationEmojisOrder,
  createPublicationJoinsOrder,
  createPublicationViewsOrderExecution,
  createPublicationEmojisOrderExecution,
  createPublicationJoinsOrderExecution,
  getPublicationJoinsOrderById,
  getPublicationJoinsOrderExecutionById,
  getPublicationJoinsOrdersExecutionByTelegramAppId,
  getPublicationViewsOrderById,
  getPublicationViewsOrderExecutionById,
  getPublicationViewsOrdersExecutionByTelegramAppId,
  getPublicationEmojisOrderById,
  getPublicationEmojisOrderExecutionById,
  getPublicationEmojisOrderExecutionsByTelegramAppId,
  getActivePublicationEmojisOrderExecutionActors,
  getPublicationActionOrderByIdempotencyKey,
  deletePublicationActionOrderById,
  CreatePublicationJoinsOrderArgs,
  CreatePublicationJoinsOrderReturns,
  CreatePublicationJoinsOrderExecutionArgs,
  CreatePublicationJoinsOrderExecutionReturns,
  CreatePublicationViewsOrderReturns,
  CreatePublicationViewsOrderArgs,
  CreatePublicationViewsOrderExecutionArgs,
  CreatePublicationViewsOrderExecutionReturns,
  CreatePublicationEmojisOrderArgs,
  CreatePublicationEmojisOrderReturns,
  CreatePublicationEmojisOrderExecutionArgs,
  GetPublicationJoinsOrderExecutionByIdArgs,
  GetPublicationJoinsOrderExecutionByIdReturns,
  GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns,
  GetPublicationViewsOrderExecutionByIdArgs,
  GetPublicationViewsOrderExecutionByIdReturns,
  GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  GetPublicationViewsOrdersExecutionByTelegramAppIdReturns,
  GetPublicationEmojisOrderExecutionByIdArgs,
  GetPublicationEmojisOrderExecutionByIdReturns,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdReturns,
  GetActivePublicationEmojisOrderExecutionActorsReturns,
  GetPublicationEmojisOrderByIdArgs,
  GetPublicationEmojisOrderByIdReturns,
  GetPublicationJoinsOrderByIdArgs,
  GetPublicationJoinsOrderByIdReturns,
  GetPublicationViewsOrderByIdArgs,
  GetPublicationViewsOrderByIdReturns,
  getPublicationEmojisOrderExecutionByOrderAndApp,
  GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  GetPublicationEmojisOrderExecutionByOrderAndAppReturns,
  GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
  GetPublicationActionOrderByIdempotencyKeyArgs,
  GetPublicationActionOrderByIdempotencyKeyReturns,
  DeletePublicationActionOrderByIdArgs,
  DeletePublicationActionOrderByIdReturns,
} from '../../../edgeql/queries';
import { getLogger } from '../order.logger';

@Injectable()
export class PublicationActionOrderDatabaseProvider {
  constructor(private readonly $gel: GelService) {}
  private readonly logger = getLogger('PublicationActionOrderDatabaseProvider');

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    return await createPublicationJoinsOrder(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return await createPublicationJoinsOrderExecution(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdArgs,
  ): Promise<GetPublicationJoinsOrderByIdReturns> {
    return await getPublicationJoinsOrderById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdArgs,
  ): Promise<GetPublicationJoinsOrderExecutionByIdReturns> {
    return await getPublicationJoinsOrderExecutionById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationJoinsOrdersExecutionByTelegramAppId(
    request: GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns> {
    return await getPublicationJoinsOrdersExecutionByTelegramAppId(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderReturns> {
    return await createPublicationViewsOrder(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return await createPublicationViewsOrderExecution(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdArgs,
  ): Promise<GetPublicationViewsOrderByIdReturns> {
    return await getPublicationViewsOrderById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdArgs,
  ): Promise<GetPublicationViewsOrderExecutionByIdReturns> {
    return await getPublicationViewsOrderExecutionById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationViewsOrdersExecutionByTelegramAppId(
    request: GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationViewsOrdersExecutionByTelegramAppIdReturns> {
    return await getPublicationViewsOrdersExecutionByTelegramAppId(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    const response = await createPublicationEmojisOrder(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
    return response;
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return await createPublicationEmojisOrderExecution(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdArgs,
  ): Promise<GetPublicationEmojisOrderByIdReturns> {
    return await getPublicationEmojisOrderById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrdersExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return await getPublicationEmojisOrderExecutionById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return await getPublicationEmojisOrderExecutionById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionsByTelegramAppIdReturns> {
    return await getPublicationEmojisOrderExecutionsByTelegramAppId(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getActivePublicationEmojisOrderExecutionActors(): Promise<GetActivePublicationEmojisOrderExecutionActorsReturns> {
    return await getActivePublicationEmojisOrderExecutionActors(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
    );
  }

  async getPublicationEmojisOrderExecutionByOrderAndApp(
    request: GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByOrderAndAppReturns> {
    return await getPublicationEmojisOrderExecutionByOrderAndApp(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationActionOrderByIdempotencyKey(
    request: GetPublicationActionOrderByIdempotencyKeyArgs,
  ): Promise<GetPublicationActionOrderByIdempotencyKeyReturns> {
    return await getPublicationActionOrderByIdempotencyKey(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async deletePublicationActionOrderById(
    request: DeletePublicationActionOrderByIdArgs,
  ): Promise<DeletePublicationActionOrderByIdReturns> {
    return await deletePublicationActionOrderById(
      this.$gel.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }
}
