import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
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
} from '../../../edgeql/queries';
import { getLogger } from '../order.logger';

@Injectable()
export class PublicationActionOrderDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}
  private readonly logger = getLogger('PublicationActionOrderDatabaseProvider');

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    return await createPublicationJoinsOrder(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationJoinsOrderExecution(
    request: CreatePublicationJoinsOrderExecutionArgs,
  ): Promise<CreatePublicationJoinsOrderExecutionReturns> {
    return await createPublicationJoinsOrderExecution(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationJoinsOrderById(
    request: GetPublicationJoinsOrderByIdArgs,
  ): Promise<GetPublicationJoinsOrderByIdReturns> {
    return await getPublicationJoinsOrderById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationJoinsOrderExecutionById(
    request: GetPublicationJoinsOrderExecutionByIdArgs,
  ): Promise<GetPublicationJoinsOrderExecutionByIdReturns> {
    return await getPublicationJoinsOrderExecutionById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationJoinsOrdersExecutionByTelegramAppId(
    request: GetPublicationJoinsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationJoinsOrdersExecutionByTelegramAppIdReturns> {
    return await getPublicationJoinsOrdersExecutionByTelegramAppId(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationViewsOrder(
    request: CreatePublicationViewsOrderArgs,
  ): Promise<CreatePublicationViewsOrderReturns> {
    return await createPublicationViewsOrder(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationViewsOrderExecution(
    request: CreatePublicationViewsOrderExecutionArgs,
  ): Promise<CreatePublicationViewsOrderExecutionReturns> {
    return await createPublicationViewsOrderExecution(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationViewsOrderById(
    request: GetPublicationViewsOrderByIdArgs,
  ): Promise<GetPublicationViewsOrderByIdReturns> {
    return await getPublicationViewsOrderById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationViewsOrderExecutionById(
    request: GetPublicationViewsOrderExecutionByIdArgs,
  ): Promise<GetPublicationViewsOrderExecutionByIdReturns> {
    return await getPublicationViewsOrderExecutionById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationViewsOrdersExecutionByTelegramAppId(
    request: GetPublicationViewsOrdersExecutionByTelegramAppIdArgs,
  ): Promise<GetPublicationViewsOrdersExecutionByTelegramAppIdReturns> {
    return await getPublicationViewsOrdersExecutionByTelegramAppId(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async createPublicationEmojisOrder(
    request: CreatePublicationEmojisOrderArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    console.log('request in createPublicationEmojisOrder', request);
    const response = await createPublicationEmojisOrder(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
    console.log('response in createPublicationEmojisOrder', response);
    return response;
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return await createPublicationEmojisOrderExecution(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderById(
    request: GetPublicationEmojisOrderByIdArgs,
  ): Promise<GetPublicationEmojisOrderByIdReturns> {
    return await getPublicationEmojisOrderById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrdersExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return await getPublicationEmojisOrderExecutionById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderExecutionById(
    request: GetPublicationEmojisOrderExecutionByIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByIdReturns> {
    return await getPublicationEmojisOrderExecutionById(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderExecutionsByTelegramAppId(
    request: GetPublicationEmojisOrderExecutionsByTelegramAppIdArgs,
  ): Promise<GetPublicationEmojisOrderExecutionsByTelegramAppIdReturns> {
    return await getPublicationEmojisOrderExecutionsByTelegramAppId(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }

  async getPublicationEmojisOrderExecutionByOrderAndApp(
    request: GetPublicationEmojisOrderExecutionByOrderAndAppArgs,
  ): Promise<GetPublicationEmojisOrderExecutionByOrderAndAppReturns> {
    return await getPublicationEmojisOrderExecutionByOrderAndApp(
      this.$edgedb.client.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      request,
    );
  }
}
