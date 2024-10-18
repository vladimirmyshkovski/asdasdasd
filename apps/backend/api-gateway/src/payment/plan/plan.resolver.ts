import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import { GqlAuthGuard } from '../../auth';
import { PaymentPlanService } from './plan.service';
import { logger } from './plan.logger';
import { CreatePaymentPlanInput, PaymentPlanModel } from './plan.model';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Resolver(() => PaymentPlanModel)
export class PaymentPlanResolver {
  private readonly logger = logger;

  constructor(private readonly planService: PaymentPlanService) {}

  @Mutation(() => PaymentPlanModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentPlan(
    @Args('createPaymentPlanData') args: CreatePaymentPlanInput,
  ): Promise<PaymentPlanModel> {
    const created = await this.planService.createPaymentPlan(args);
    if (created.success) {
      const { id } = created.success;
      const { success } = await this.planService.getPaymentPlanById({
        id,
      });
      if (success) {
        return {
          ...success,
          invoices: [],
        };
      }
    }
    throw new Error();
  }

  @Query(() => PaymentPlanModel)
  @UseGuards(GqlAuthGuard)
  async getPaymentPlanById(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<PaymentPlanModel> {
    const { success } = await this.planService.getPaymentPlanById({
      id,
    });
    if (success) {
      return {
        ...success,
        invoices: [],
      };
    }
    throw new GraphQLError('');
  }
}
