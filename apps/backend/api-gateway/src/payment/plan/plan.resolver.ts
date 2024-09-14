import { UseGuards } from '@nestjs/common';
import {
  Resolver,
  Args,
  Query,
  Mutation,
  ResolveField,
  Parent,
  ID,
} from '@nestjs/graphql';
import { PaymentPlan } from '@kvads/proto/dist/target/payment/payment.interfaces';
import { GraphQLError } from 'graphql';
import { GqlUser, GqlAuthGuard } from '../../auth';
import { PaymentPlanService } from './plan.service';
import { logger } from './plan.logger';
import { CreatePaymentPlanInput, PaymentPlanModel } from './plan.model';

type Duration = PaymentPlan['duration'];

@Resolver(() => PaymentPlanModel)
export class PaymentPlanResolver {
  private readonly logger = logger;

  constructor(private readonly planService: PaymentPlanService) {}

  @Mutation((returns) => PaymentPlanModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentPlan(
    @Args('createPaymentPlanData') args: CreatePaymentPlanInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<PaymentPlanModel> {
    const created = await this.planService.createPaymentPlan(args);
    if (created.success) {
      const { id } = created.success;
      const { success, error } = await this.planService.getPaymentPlanById({
        id,
      });
      if (success) {
        return {
          ...success,
          invoices: [],
          // duration: {} as Duration,
        };
      }
    }
    throw new Error();
  }

  @Query((returns) => PaymentPlanModel)
  @UseGuards(GqlAuthGuard)
  async getPaymentPlanById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<PaymentPlanModel> {
    const { success, error } = await this.planService.getPaymentPlanById({
      id,
    });
    if (success) {
      return {
        ...success,
        invoices: [],
        // duration: {} as Duration,
      };
    }
    throw new GraphQLError('');
  }

  /*
  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async duration(@Parent() plan: PaymentPlanModel): Promise<Duration> {
    return plan.duration as Duration;
  }
  */
}
