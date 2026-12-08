import {
  Args,
  Context,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { Inject, UseGuards, forwardRef } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { GqlAuthGuard, PermissionGuard, RequirePermission } from '@auth';
import { GqlThrottlerGuard } from '../../auth/guards/gql-throttler.guard';
import { PublicationService } from '../publication';
import { PublicationModel } from '../publication/models';
import { CreatePlanInput, PlanModel, UpdatePlanInput } from './models';
import { PlanService } from './plan.service';
import { TelegramChannelService } from '../../telegram';
import { getLogger } from '@kvads/common-module';

// @Logger()
@UseGuards(GqlThrottlerGuard)
@Resolver(() => PlanModel)
export class PlanResolver {
  private readonly logger = getLogger('PlanResolver');
  constructor(
    @Inject(forwardRef(() => PublicationService))
    private readonly publicationService: PublicationService,
    private readonly planService: PlanService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation(() => PlanModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostCreate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async createPlan(@Args('createPlanData') input: CreatePlanInput) {
    const { success } = await this.planService.createPlan({ ...input });
    if (success && success.id) {
      const plan = await this.planService.getPlanById({ id: success.id });
      if (plan.success) {
        return { ...success, ...plan.success };
      }
    }
  }

  @Mutation(() => PlanModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostUpdate')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async updatePlanById(@Args('updatePlanData') input: UpdatePlanInput) {
    const { success } = await this.planService.updatePlanById({
      ...input,
    });
    if (success && success.id) {
      const plan = await this.planService.getPlanById({ id: success.id });
      if (plan.success) {
        return { ...success, ...plan.success };
      }
    }
  }

  @Mutation(() => PlanModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostDelete')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async deletePlanById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.planService.deletePlanById({
      id,
    });
    return { id, ...success };
  }

  @Mutation(() => PlanModel)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('CmsPostRestore')
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async restorePlanById(@Args('id', { type: () => ID }) id: string) {
    const { success, error } = await this.planService.restorePlanById({
      id,
    });
    if (success) {
      const plan = await this.planService.getPlanById({ id });
      if (plan.success) {
        return plan.success;
      }
    }
    throw new GraphQLError(error?.message ?? 'restorePlanById failed');
  }

  @RequirePermission('CmsPostRead')
  @Query(() => PlanModel)
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPlanById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.planService.getPlanById({
      id,
    });
    return { id, ...success };
  }

  @RequirePermission('CmsPostRead')
  @Query(() => [PlanModel])
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async getPlansByChannelId(
    @Args('channelId', { type: () => String }) channelId: string,
  ) {
    const { success } = await this.planService.getPlansByChannelId({
      channelId,
    });
    if (success) {
      return success.plans || [];
    }
  }

  @ResolveField(() => [PublicationModel])
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async publications(
    @Parent() plan: PlanModel,
    @Args('offset', { type: () => Number, nullable: true }) offset: number,
    @Args('limit', { type: () => Number, nullable: true }) limit: number,
  ) {
    const planId = plan.id;
    const { success } = await this.publicationService.getPublicationsByPlanId({
      planId,
      offset,
      limit,
    });
    return success?.publications;
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async channel(@Parent() plan: PlanModel, @Context() context: any) {
    const id = plan.channelId;
    const organizationId =
      context.req?.organizationId ?? context.req?.user?.organizationId ?? '';

    if (id) {
      const { success } =
        await this.telegramChannelService.getTelegramChannelById({
          id,
          organizationId,
        });
      if (success) {
        return success;
      }
    }
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async startDate(@Parent() plan: PlanModel) {
    return plan.startDate ? new Date(plan.startDate) : null;
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard, PermissionGuard)
  async endDate(@Parent() plan: PlanModel) {
    return plan.endDate ? new Date(plan.endDate) : null;
  }
}
