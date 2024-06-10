import { Resolver, Args, Query, Mutation } from '@nestjs/graphql';
import { CreatePlanInput, PlanModel } from './models';
import { GqlAuthGuard } from '../../auth';
import { GqlUser } from '../../auth';
import { UseGuards } from '@nestjs/common';
import { PlanService } from './plan.service';

@Resolver((of: any) => PlanModel)
export class PlanResolver {
  constructor(private readonly planService: PlanService) {}

  @Mutation((returns) => PlanModel)
  @UseGuards(GqlAuthGuard)
  async createPlan(
    @Args('createPlanData') input: CreatePlanInput,
    @GqlUser() user: { token: string; account: string }
  ) {
    const { account } = user;
    return this.planService.createPlan(input);
  }

  @Query((returns) => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlanById(@Args('id', { type: () => String }) id: string) {
    return this.planService.getPlanById({
      id
    });
  }

  @Query((returns) => [PlanModel])
  @UseGuards(GqlAuthGuard)
  async getPlansByChannel(@GqlUser() user: { token: string; account: string }) {
    const { account } = user;
    return this.planService.getPlansByChannel({
      channel: account
    });
  }
}
