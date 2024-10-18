import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Inject, UseGuards, forwardRef } from '@nestjs/common';
import { GqlAuthGuard } from '../../auth';
import { PublicationService } from '../publication';
import { PublicationModel } from '../publication/models';
import { CreatePlanInput, PlanModel, UpdatePlanInput } from './models';
import { PlanService } from './plan.service';
import { TelegramChannelService } from '../../telegram';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { logger } from './plan.logger';

@Logger()
@Resolver(() => PlanModel)
export class PlanResolver {
  private readonly logger = logger;
  constructor(
    @Inject(forwardRef(() => PublicationService))
    private readonly publicationService: PublicationService,
    private readonly planService: PlanService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation(() => PlanModel)
  @UseGuards(GqlAuthGuard)
  async createPlan(@Args('createPlanData') input: CreatePlanInput) {
    const { success, error } = await this.planService.createPlan({ ...input });
    console.log('success in createPlan', success);
    console.log('error in createPlan', error);
    if (success && success.id) {
      const plan = await this.planService.getPlanById({ id: success.id });
      console.log('plan.success in createPlan', plan.success);
      console.log('plan.error in createPlan', plan.error);
      if (plan.success) {
        return { ...success, ...plan.success };
      }
    }
  }

  @Mutation(() => PlanModel)
  @UseGuards(GqlAuthGuard)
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
  @UseGuards(GqlAuthGuard)
  async deletePlanById(@Args('id', { type: () => ID }) id: string) {
    console.log('id in deletePlanById', id);
    const { success } = await this.planService.deletePlanById({
      id,
    });
    console.log('success in deletePlanById', success);
    return { id, ...success };
  }

  @Query(() => PlanModel)
  @UseGuards(GqlAuthGuard)
  async getPlanById(@Args('id', { type: () => ID }) id: string) {
    const { success } = await this.planService.getPlanById({
      id,
    });
    console.log('success in getPlanById', success);
    return { id, ...success };
  }

  /*
  @Query((returns) => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlansByAccount(@GqlUser() user: { token: string; account: string }) {
    const { account } = user;
    const { success } =
      await this.telegramChannelService.getTelegramChannelsByAccount({
        account,
      });
    console.log('succeses in getPlansByAccount', success);
    const plans = [];
    if (success) {
      for (const channel of success.channels) {
        console.log('channel', channel);
        const channelId = channel.id;
        const response = await this.planService.getPlansByChannelId({
          channelId,
        });
        console.log('response', response);
        if (response.success) {
          plans.push(...response.success.plans);
        }
      }
    }
    return plans;
  }
  */

  @Query(() => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlansByChannelId(
    @Args('channelId', { type: () => String }) channelId: string,
  ) {
    console.log('channelId in getPlansByChannel', channelId);
    const { success } = await this.planService.getPlansByChannelId({
      channelId,
    });
    if (success) {
      console.log('success in  getPlansByChannelId', success);
      return success.plans || [];
    }
  }

  @ResolveField(() => [PublicationModel])
  @UseGuards(GqlAuthGuard)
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
  @UseGuards(GqlAuthGuard)
  async channel(@Parent() plan: PlanModel) {
    const id = plan.channelId;

    if (id) {
      const { success } =
        await this.telegramChannelService.getTelegramChannelById({
          id,
        });
      if (success) {
        return success;
      }
    }
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async startDate(@Parent() plan: PlanModel) {
    console.log('plan', plan);
    return plan.startDate ? new Date(plan.startDate) : null;
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async endDate(@Parent() plan: PlanModel) {
    console.log('plan', plan);
    return plan.endDate ? new Date(plan.endDate) : null;
  }
}
