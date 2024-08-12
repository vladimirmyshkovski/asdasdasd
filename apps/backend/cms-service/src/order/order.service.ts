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
} from '../../edgeql/queries';
import { PublicationActionOrderDatabaseProvider } from './provider';
import { logger } from './order.logger';

@Injectable()
export class PublicationActionOrderService {
  private logger = logger;
  constructor(
    private readonly database: PublicationActionOrderDatabaseProvider,
  ) {}

  async createPublicationJoinsOrder(
    request: CreatePublicationJoinsOrderArgs,
  ): Promise<CreatePublicationJoinsOrderReturns> {
    return this.database.createPublicationJoinsOrder(request);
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
    return this.database.createPublicationEmojisOrder(request);
  }

  async createPublicationEmojisOrderExecution(
    request: CreatePublicationEmojisOrderExecutionArgs,
  ): Promise<CreatePublicationEmojisOrderReturns> {
    return this.database.createPublicationEmojisOrderExecution(request);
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
}
