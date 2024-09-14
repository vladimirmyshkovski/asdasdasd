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
import {
  CreatePaymentEvmInvoiceInput,
  PaymentEvmInvoiceModel,
} from './invoice.model';
import { PaymentEvmInvoiceService } from './invoice.service';
import { logger } from './invoice.logger';
import { PaymentPlan } from '@kvads/proto/dist/target/payment/payment.interfaces';
import { PaymentPlanModel, PaymentPlanService } from '../plan';

type Duration = PaymentPlan['duration'];

@Resolver(() => PaymentEvmInvoiceModel)
export class PaymentEvmInvoiceResolver {
  private readonly logger = logger;

  constructor(
    private readonly invoiceService: PaymentEvmInvoiceService,
    private readonly planService: PaymentPlanService,
  ) {}

  @Mutation((returns) => PaymentEvmInvoiceModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentEvmInvoice(
    @Args('createPaymentEvmInvoiceData') args: CreatePaymentEvmInvoiceInput,
    @GqlUser() user: { token: string; account: string },
  ): Promise<PaymentEvmInvoiceModel> {
    const created = await this.invoiceService.createPaymentEvmInvoice(args);
    if (created.success) {
      const { id } = created.success;
      const { success, error } =
        await this.invoiceService.getPaymentEvmInvoiceById({
          id,
        });
      if (success) {
        return {
          ...success,
          plan: {
            id: success.planId,
            invoices: [],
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

  @Query((returns) => PaymentEvmInvoiceModel)
  @UseGuards(GqlAuthGuard)
  async getPaymentEvmInvoiceById(
    @Args('id', { type: () => ID }) id: string,
    @GqlUser() user: { token: string; account: string },
  ): Promise<PaymentEvmInvoiceModel> {
    const { success, error } =
      await this.invoiceService.getPaymentEvmInvoiceById({
        id,
      });
    if (success) {
      return {
        ...success,
        plan: {
          id: success.planId,
          invoices: [],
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
  async plan(
    @Parent() invoice: PaymentEvmInvoiceModel,
  ): Promise<PaymentPlanModel> {
    const { id } = invoice.plan;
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
}
