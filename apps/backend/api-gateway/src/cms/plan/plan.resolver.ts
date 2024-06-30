import { Resolver, Args, Query, Mutation, ResolveField, Parent } from '@nestjs/graphql';
import { Inject, UseGuards, forwardRef } from '@nestjs/common';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { PublicationModel, PublicationService } from '../publication';
import { CreatePlanInput, PlanModel } from './models';
import { PlanService } from './plan.service';
import { TelegramChannelService } from '../../telegram';

@Resolver((of: any) => PlanModel)
export class PlanResolver {
  constructor(
    private readonly planService: PlanService,
    @Inject(forwardRef(() => PublicationService))
    private readonly publicationService: PublicationService,
    private readonly telegramChannelService: TelegramChannelService
  ) {}

  @Mutation((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async createPlan(
    @Args('createPlanData') input: CreatePlanInput,
    @GqlUser() user: { token: string; account: string }
  ) {
    const { account } = user;
    return this.planService.createPlan({ ...input });
  }

  @Query((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async getPlanById(@Args('id', { type: () => String }) id: string) {
    return this.planService.getPlanById({
      id
    });
  }

  @Query((returns) => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlansByAccount(@GqlUser() user: { token: string; account: string }) {
    const { account } = user;
    const { success } = await this.telegramChannelService.getTelegramChannelsByAccount({ account });
    const plans = [];
    if (success) {
      for (const channel of success.channels) {
        const response = await this.planService.getPlansByChannel({
          channel: channel.id
        });
        if (response.success) {
          plans.push(...response.success.plans);
        }
      }
    }
    return plans;
  }

  @Query((returns) => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlansByChannel(
    @Args('channel', { type: () => String }) channel: string,
    @GqlUser() user: { token: string; account: string }
  ) {
    return this.planService.getPlansByChannel({
      channel
    });
  }

  @ResolveField((returns) => [PublicationModel])
  @UseGuards(GqlAuthGuard)
  async getPublications(
    @Parent() plan: PlanModel,
    @GqlUser() user: { token: string; account: string }
  ) {
    const planId = plan.id;
    const { publications } = await this.publicationService.getPublicationsByPlanId({
      planId
    });
    return publications;
  }
}
