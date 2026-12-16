import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import {
  GetPublicationEmojisOrderByIdSuccessResponse,
  GetPublicationEmojisOrderExecutionByIdSuccessResponse,
  GetPublicationEmojisOrderExecutionsByActorSuccessResponse,
  GetPublicationJoinsOrderByIdSuccessResponse,
  GetPublicationJoinsOrderExecutionByIdSuccessResponse,
  GetPublicationViewsOrderByIdSuccessResponse,
  GetPublicationViewsOrderExecutionByIdSuccessResponse,
} from '@proto/cms/order/order.pb';
import {
  ActorInput,
  CreatePublicationEmojisOrderExecutionInput,
  CreatePublicationEmojisOrderInput,
  CreatePublicationJoinsOrderExecutionInput,
  CreatePublicationJoinsOrderInput,
  CreatePublicationViewsOrderExecutionInput,
  CreatePublicationViewsOrderInput,
  UpdatePublicationOrderExecutionInput,
  UpdatePublicationOrderInput,
} from './order.model';
import { PublicationActionOrderService } from './order.service';
import { logger } from './order.logger';
import {
  PublicationActionOrderExecutionModel,
  PublicationActionOrderModel,
} from '../publication';
import {
  GqlAuthGuard,
  GqlUser,
  PermissionGuard,
  RequirePermission,
} from '@auth';
import { JwtUserPayload } from '@auth/types/jwt-user.payload';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Resolver(() => PublicationActionOrderModel)
export class PublicationActionOrderResolver {
  private readonly logger = logger;
  constructor(private readonly orderService: PublicationActionOrderService) {}

  @Mutation((_returns) => PublicationActionOrderModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublicationJoinsOrder(
    @Args('createPublicationJoinsOrderData')
    input: CreatePublicationJoinsOrderInput,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationJoinsOrderByIdSuccessResponse> {
    const { success } =
      await this.orderService.createPublicationJoinsOrder(input);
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

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationJoinsOrderById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationJoinsOrderByIdSuccessResponse> {
    const execution = await this.orderService.getPublicationJoinsOrderById({
      id,
    });
    if (execution.success) {
      return { ...execution.success };
    }
    throw new GraphQLError('Error');
  }

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationOrderById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ) {
    const order = await this.orderService.getPublicationOrderById(id);
    return { ...order.success };
  }

  @Mutation((_returns) => PublicationActionOrderModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublicationViewsOrder(
    @Args('createPublicationViewsOrderData')
    input: CreatePublicationViewsOrderInput,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationViewsOrderByIdSuccessResponse> {
    const { success } =
      await this.orderService.createPublicationViewsOrder(input);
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

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationViewsOrderById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationViewsOrderByIdSuccessResponse> {
    const execution = await this.orderService.getPublicationViewsOrderById({
      id,
    });
    if (execution.success) {
      return { ...execution.success };
    }
    throw new GraphQLError('Error');
  }

  @Mutation((_returns) => PublicationActionOrderModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublicationEmojisOrder(
    @Args('createPublicationEmojisOrderData')
    input: CreatePublicationEmojisOrderInput,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationEmojisOrderByIdSuccessResponse> {
    this.logger.debug(
      { input },
      'PublicationActionOrderResolver.createPublicationEmojisOrder input',
    );
    const { success } =
      await this.orderService.createPublicationEmojisOrder(input);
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

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationEmojisOrderById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationEmojisOrderByIdSuccessResponse> {
    const execution = await this.orderService.getPublicationEmojisOrderById({
      id,
    });
    this.logger.debug(
      { success: execution.success },
      'PublicationActionOrderResolver.getPublicationEmojisOrderById execution',
    );
    if (execution.success) {
      return execution.success;
    }
    throw new GraphQLError('Error');
  }

  @Mutation(() => PublicationActionOrderModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async updatePublicationOrder(
    @Args('updatePublicationOrderData') input: UpdatePublicationOrderInput,
    @GqlUser() _user: JwtUserPayload,
  ) {
    const { success } = await this.orderService.updatePublicationOrder({
      id: input.id,
      startDate: input.startDate,
      endDate: input.endDate,
    });
    if (success) {
      const order = await this.orderService.getPublicationOrderById(success.id);
      return { ...order.success };
    }
    throw new GraphQLError('Error');
  }

  @Mutation(() => PublicationActionOrderModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async cancelPublicationOrder(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ) {
    const { success } = await this.orderService.cancelPublicationOrder({ id });
    if (success) {
      const order = await this.orderService.getPublicationOrderById(success.id);
      return { ...order.success };
    }
    throw new GraphQLError('Error');
  }

  @ResolveField(() => [PublicationActionOrderModel])
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async executions(
    @Parent() order: PublicationActionOrderModel,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<PublicationActionOrderExecutionModel[]> {
    return order.executions || [];
  }
}

@Resolver(() => PublicationActionOrderExecutionModel)
export class PublicationActionOrderExecutionResolver {
  private readonly logger = logger;
  constructor(private readonly orderService: PublicationActionOrderService) {}

  @Mutation((_returns) => PublicationActionOrderExecutionModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublicationJoinsOrderExecution(
    @Args('createPublicationJoinsOrderExecutionData')
    input: CreatePublicationJoinsOrderExecutionInput,
    @GqlUser() _user: JwtUserPayload,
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

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderExecutionModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationJoinsOrderExecutionById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationJoinsOrderExecutionByIdSuccessResponse> {
    const execution =
      await this.orderService.getPublicationJoinsOrderExecutionById({
        id,
      });
    if (execution.success) {
      return { ...execution.success };
    }
    throw new GraphQLError('Error');
  }

  @Mutation((_returns) => PublicationActionOrderExecutionModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublicationViewsOrderExecution(
    @Args('createPublicationViewsOrderExecutionData')
    input: CreatePublicationViewsOrderExecutionInput,
    @GqlUser() _user: JwtUserPayload,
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

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderExecutionModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationViewsOrderExecutionById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationViewsOrderExecutionByIdSuccessResponse> {
    const execution =
      await this.orderService.getPublicationViewsOrderExecutionById({
        id,
      });
    if (execution.success) {
      return { ...execution.success };
    }
    throw new GraphQLError('Error');
  }

  @Mutation((_returns) => PublicationActionOrderExecutionModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPublicationEmojisOrderExecution(
    @Args('createPublicationEmojisOrderExecutionData')
    input: CreatePublicationEmojisOrderExecutionInput,
    @GqlUser() _user: JwtUserPayload,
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

  @RequirePermission('CmsPostRead')
  @Query(() => PublicationActionOrderExecutionModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationEmojisOrderExecutionById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<GetPublicationEmojisOrderExecutionByIdSuccessResponse> {
    const execution =
      await this.orderService.getPublicationEmojisOrderExecutionById({
        id,
      });
    if (execution.success) {
      return { ...execution.success };
    }
    throw new GraphQLError('Error');
  }

  @Mutation(() => PublicationActionOrderExecutionModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async updatePublicationOrderExecution(
    @Args('updatePublicationOrderExecutionData')
    input: UpdatePublicationOrderExecutionInput,
    @GqlUser() _user: JwtUserPayload,
  ) {
    const { success } = await this.orderService.updatePublicationOrderExecution(
      {
        id: input.id,
        actor: input.actor,
        startDate: input.startDate,
        endDate: input.endDate,
      },
    );
    if (success) {
      const execution =
        await this.orderService.getPublicationEmojisOrderExecutionById({
          id: success.id,
        });
      if (execution.success) {
        return { ...execution.success };
      }
    }
    throw new GraphQLError('Error');
  }

  @Mutation(() => PublicationActionOrderExecutionModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async cancelPublicationOrderExecution(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() _user: JwtUserPayload,
  ) {
    const { success } = await this.orderService.cancelPublicationOrderExecution(
      { id },
    );
    if (success) {
      const execution =
        await this.orderService.getPublicationEmojisOrderExecutionById({
          id: success.id,
        });
      if (execution.success) {
        return { ...execution.success };
      }
    }
    throw new GraphQLError('Error');
  }

  @RequirePermission('CmsPostRead')
  @Query(() => [PublicationActionOrderExecutionModel])
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPublicationEmojisOrderExecutionsByActor(
    @Args('actor', { type: () => ActorInput }) actor: ActorInput,
    @GqlUser() _user: JwtUserPayload,
  ): Promise<
    GetPublicationEmojisOrderExecutionsByActorSuccessResponse['executions']
  > {
    const execution =
      await this.orderService.getPublicationEmojisOrderExecutionsByActor({
        actor: {
          platform: actor.platform,
          actorId: actor.actorId,
        },
      });
    if (execution.success) {
      return execution.success.executions || [];
    }
    throw new GraphQLError('Error');
  }
}
