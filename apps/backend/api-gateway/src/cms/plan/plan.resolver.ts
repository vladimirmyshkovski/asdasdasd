import {
  Resolver,
  Args,
  Query,
  Mutation,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { Inject, UseGuards, forwardRef } from '@nestjs/common';
import { GqlUser, GqlAuthGuard } from '../../auth';
import { PublicationService } from '../publication';
import { PublicationModel } from '../publication/models';
import { CreatePlanInput, PlanModel, UpdatePlanInput } from './models';
import { PlanService } from './plan.service';
import { TelegramChannelService } from '../../telegram';

@Resolver(() => PlanModel)
export class PlanResolver {
  constructor(
    @Inject(forwardRef(() => PublicationService))
    private readonly publicationService: PublicationService,
    private readonly planService: PlanService,
    private readonly telegramChannelService: TelegramChannelService,
  ) {}

  @Mutation((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async createPlan(
    @Args('createPlanData') input: CreatePlanInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const { success, error } = await this.planService.createPlan({ ...input });
    if (success && success.id) {
      const plan = await this.planService.getPlanById({ id: success.id });
      if (plan.success) {
        return { ...success, ...plan.success };
      }
    }
  }

  @Mutation((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async updatePlanById(
    @Args('updatePlanData') input: UpdatePlanInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { account } = user;
    const { success, error } = await this.planService.updatePlanById({
      ...input,
    });
    if (success && success.id) {
      const plan = await this.planService.getPlanById({ id: success.id });
      if (plan.success) {
        return { ...success, ...plan.success };
      }
    }
  }

  @Mutation((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async deletePlanById(@Args('id', { type: () => String }) id: string) {
    const { success, error } = await this.planService.deletePlanById({
      id,
    });
    return { id, ...success };
  }

  @Query((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async getPlanById(@Args('id', { type: () => String }) id: string) {
    const { success, error } = await this.planService.getPlanById({
      id,
    });
    return { id, ...success };
  }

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

  @Query((returns) => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlansByChannelId(
    @Args('channelId', { type: () => String }) channelId: string,
    @GqlUser() user: { token: string; account: string },
  ) {
    console.log('channelId in getPlansByChannel', channelId);
    const { success, error } = await this.planService.getPlansByChannelId({
      channelId,
    });
    if (success) {
      return success.plans || [];
    }
  }

  @ResolveField((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async publications(
    @Parent() plan: PlanModel,
    @Args('offset', { type: () => Number, nullable: true }) offset: number,
    @Args('limit', { type: () => Number, nullable: true }) limit: number,
    @GqlUser() user: { token: string; account: string },
  ) {
    const planId = plan.id;
    const { success, error } =
      await this.publicationService.getPublicationsByPlanId({
        planId,
        offset,
        limit,
      });
    return success?.publications;
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async channel(
    @Parent() plan: PlanModel,
    @GqlUser() user: { token: string; account: string },
  ) {
    const id = plan.channelId;

    if (id) {
      const { success, error } =
        await this.telegramChannelService.getTelegramChannelById({
          id,
        });
      if (success) {
        return success;
      }
    }
  }
}
