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
import { GraphQLError } from 'graphql';
import { GqlUser, GqlAuthGuard } from '../../auth';
import { CreatePaymentEvmBillInput, PaymentEvmBillModel } from './bill.model';
import { PaymentEvmBillService } from './bill.service';
import { logger } from './bill.logger';
import { PaymentPlan } from '@kvads/proto/dist/target/payment/payment.interfaces';
import { PaymentPlanModel, PaymentPlanService } from '../plan';

type Duration = PaymentPlan['duration'];

@Resolver(() => PaymentEvmBillModel)
export class PaymentEvmBillResolver {
  private readonly logger = logger;

  constructor(
    private readonly billService: PaymentEvmBillService,
    private readonly planService: PaymentPlanService,
  ) {}

  @Mutation((returns) => PaymentEvmBillModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentEvmBill(
    @Args('createPaymentEvmBillData') args: CreatePaymentEvmBillInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<PaymentEvmBillModel> {
    const created = await this.billService.createPaymentEvmBill(args);
    if (created.success) {
      const { id } = created.success;
      const { success, error } = await this.billService.getPaymentEvmBillById({
        id,
      });
      if (success) {
        return {
          ...success,
          plan: {
            id: success.planId,
            bills: [],
            name: '',
            //  duration: {} as Duration,
          },
          amount: {
            id: '',
            value: 1,
            currency: {
              id: '',
              name: '',
              symbol: '',
            },
          },
          startAt: new Date(success.startDate ? success.startDate : ''),
          endAt: new Date(success.endDate ? success.endDate : ''),
          createdAt: new Date(success.startDate ? success.startDate : ''),
          updatedAt: new Date(success.endDate ? success.endDate : ''),
        };
      }
    }
    throw new Error();
  }

  @Query((returns) => PaymentEvmBillModel)
  @UseGuards(GqlAuthGuard)
  async getPaymentEvmBillById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<PaymentEvmBillModel> {
    const { success, error } = await this.billService.getPaymentEvmBillById({
      id,
    });
    if (success) {
      return {
        ...success,
        plan: {
          id: success.planId,
          bills: [],
          name: '',
          // duration: {} as Duration,
        },
        amount: {
          id: '',
          value: 1,
          currency: {
            id: '',
            name: '',
            symbol: '',
          },
        },
        startAt: new Date(success.startDate ? success.startDate : ''),
        endAt: new Date(success.endDate ? success.endDate : ''),
        createdAt: new Date(success.startDate ? success.startDate : ''),
        updatedAt: new Date(success.endDate ? success.endDate : ''),
      };
    }
    throw new GraphQLError('');
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async plan(@Parent() bill: PaymentEvmBillModel): Promise<PaymentPlanModel> {
    const { id } = bill.plan;
    const { success, error } = await this.planService.getPaymentPlanById({
      id,
    });
    if (success) {
      return {
        ...success,
        bills: [],
        // duration: {} as Duration,
      };
    }
    throw new GraphQLError('');
  }
}
