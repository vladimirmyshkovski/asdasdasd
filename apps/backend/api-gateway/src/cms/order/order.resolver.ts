import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import { Resolver, Args, Mutation } from '@nestjs/graphql';
import {
  GetPublicationEmojisOrderByIdSuccessResponse,
  GetPublicationEmojisOrderExecutionByIdSuccessResponse,
  GetPublicationJoinsOrderByIdSuccessResponse,
  GetPublicationJoinsOrderExecutionByIdSuccessResponse,
  GetPublicationViewsOrderByIdSuccessResponse,
  GetPublicationViewsOrderExecutionByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/order/order.pb';
import {
  CreatePublicationEmojisOrderExecutionInput,
  CreatePublicationEmojisOrderInput,
  CreatePublicationJoinsOrderExecutionInput,
  CreatePublicationJoinsOrderInput,
  CreatePublicationViewsOrderExecutionInput,
  CreatePublicationViewsOrderInput,
} from './order.model';
import { PublicationActionOrderService } from './order.service';
import { logger } from './order.logger';
import {
  PublicationActionOrderExecutionModel,
  PublicationActionOrderModel,
} from '../publication';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { CreatePublicationEmojisOrderSuccessResponse } from 'libs/proto/dist/target/cms/order/order.pb';

@Resolver(() => PublicationActionOrderModel)
export class PublicationActionOrderResolver {
  private readonly logger = logger;
  constructor(private readonly orderService: PublicationActionOrderService) {}

  @Mutation((returns) => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard)
  async createPublicationJoinsOrder(
    @Args('createPublicationJoinsOrderData')
    input: CreatePublicationJoinsOrderInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPublicationJoinsOrderByIdSuccessResponse> {
    const { success } = await this.orderService.createPublicationJoinsOrder(
      input,
    );
    if (success) {
      const { id } = success;
      const order = await this.orderService.getPublicationEmojisOrderById({
        id,
      });
      if (order.success) {
        return { ...order.success };
      }
    }
    throw new GraphQLError('Error');
  }

  @Mutation((returns) => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard)
  async createPublicationViewsOrder(
    @Args('createPublicationViewsOrderData')
    input: CreatePublicationViewsOrderInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPublicationViewsOrderByIdSuccessResponse> {
    const { success } = await this.orderService.createPublicationViewsOrder(
      input,
    );
    if (success) {
      const { id } = success;
      const order = await this.orderService.getPublicationViewsOrderById({
        id,
      });
      if (order.success) {
        return { ...order.success };
      }
    }
    throw new GraphQLError('Error');
  }

  @Mutation((returns) => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard)
  async createPublicationEmojisOrder(
    @Args('createPublicationEmojisOrderData')
    input: CreatePublicationEmojisOrderInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPublicationEmojisOrderByIdSuccessResponse> {
    console.log(
      'input in PublicationEmojisOrderResolver.createPublicationEmojisOrder',
      input,
    );
    try {
      const { success } = await this.orderService.createPublicationEmojisOrder(
        input,
      );
      if (success) {
        const { id } = success;
        const order = await this.orderService.getPublicationEmojisOrderById({
          id,
        });
        if (order.success) {
          return { ...order.success };
        }
      }
      throw new GraphQLError('Error');
    } catch (error) {
      console.error('error', error);
      throw new GraphQLError('Error');
    }
  }
}

@Resolver(() => PublicationActionOrderExecutionModel)
export class PublicationActionOrderExecutionResolver {
  private readonly logger = logger;
  constructor(private readonly orderService: PublicationActionOrderService) {}

  @Mutation((returns) => PublicationActionOrderExecutionModel)
  @UseGuards(GqlAuthGuard)
  async createPublicationJoinsOrderExecution(
    @Args('createPublicationJoinsOrderExecutionData')
    input: CreatePublicationJoinsOrderExecutionInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPublicationJoinsOrderExecutionByIdSuccessResponse> {
    const { success } =
      await this.orderService.createPublicationJoinsOrderExecution(input);
    if (success) {
      const { id } = success;
      const order =
        await this.orderService.getPublicationJoinsOrderExecutionById({
          id,
        });
      if (order.success) {
        return { ...order.success };
      }
    }
    throw new GraphQLError('Error');
  }

  @Mutation((returns) => PublicationActionOrderExecutionModel)
  @UseGuards(GqlAuthGuard)
  async createPublicationViewsOrderExecution(
    @Args('createPublicationViewsOrderExecutionData')
    input: CreatePublicationViewsOrderExecutionInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPublicationViewsOrderExecutionByIdSuccessResponse> {
    const { success } =
      await this.orderService.createPublicationViewsOrderExecution(input);
    if (success) {
      const { id } = success;
      const order =
        await this.orderService.getPublicationViewsOrderExecutionById({
          id,
        });
      if (order.success) {
        return { ...order.success };
      }
    }
    throw new GraphQLError('Error');
  }

  @Mutation((returns) => PublicationActionOrderExecutionModel)
  @UseGuards(GqlAuthGuard)
  async createPublicationEmojisOrderExecution(
    @Args('createPublicationEmojisOrderExecutionData')
    input: CreatePublicationEmojisOrderExecutionInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPublicationEmojisOrderExecutionByIdSuccessResponse> {
    const { success } =
      await this.orderService.createPublicationEmojisOrderExecution(input);
    if (success) {
      const { id } = success;
      const execution =
        await this.orderService.getPublicationEmojisOrderExecutionById({
          id,
        });
      if (execution.success) {
        return { ...execution.success };
      }
    }
    throw new GraphQLError('Error');
  }
}
