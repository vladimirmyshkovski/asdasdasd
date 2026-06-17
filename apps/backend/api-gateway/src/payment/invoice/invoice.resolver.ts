import { GraphQLError } from 'graphql';
import { UseGuards } from '@nestjs/common';
import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GetPaymentEvmInvoiceByIdSuccessResponse } from '@proto/payment/invoice/invoice.pb';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';
import { PaymentPlanService } from '../plan';
import { logger } from './invoice.logger';
import {
  CreatePaymentEvmInvoiceInput,
  PaymentEvmInvoiceModel,
} from './invoice.model';
import { PaymentEvmInvoiceService } from './invoice.service';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { PaymentAmountService } from '../amount';
import { PaymentCurrencyService } from '../currency';

@Logger()
@Resolver(() => PaymentEvmInvoiceModel)
export class PaymentEvmInvoiceResolver {
  private readonly logger = logger;

  constructor(
    private readonly invoiceService: PaymentEvmInvoiceService,
    private readonly planService: PaymentPlanService,
    private readonly currencyService: PaymentCurrencyService,
    private readonly amountService: PaymentAmountService,
  ) {}

  @Mutation(() => PaymentEvmInvoiceModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentEvmInvoice(
    @GqlUser() user: { token: string; account: string },
    @Args('createPaymentEvmInvoiceData') args: CreatePaymentEvmInvoiceInput,
  ): Promise<GetPaymentEvmInvoiceByIdSuccessResponse> {
    const { account: organizationId } = user;
    const created = await this.invoiceService.createPaymentEvmInvoice({
      ...args,
      organizationId,
    });
    if (created.success) {
      const { id } = created.success;
      const { success } = await this.invoiceService.getPaymentEvmInvoiceById({
        id,
      });
      if (success) {
        return {
          ...success,
        };
      }
    }
    throw new Error();
  }

  @Query(() => PaymentEvmInvoiceModel)
  @UseGuards(GqlAuthGuard)
  async getPaymentEvmInvoiceById(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<GetPaymentEvmInvoiceByIdSuccessResponse> {
    const { success } = await this.invoiceService.getPaymentEvmInvoiceById({
      id,
    });
    if (success) {
      return {
        ...success,
      };
    }
    throw new GraphQLError('');
  }

  @Query(() => [PaymentEvmInvoiceModel])
  @UseGuards(GqlAuthGuard)
  async getPaymentEvmInvoicesByAccount(
    @GqlUser() user: { token: string; account: string },
  ): Promise<GetPaymentEvmInvoiceByIdSuccessResponse[]> {
    const { account: organizationId } = user;
    const { success } =
      await this.invoiceService.getPaymentEvmInvoicesByAccount({
        organizationId,
      });
    if (success) {
      return success.invoices || [];
    }
    throw new GraphQLError('');
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async plan(@Parent() invoice: PaymentEvmInvoiceModel) {
    const { id } = invoice.plan;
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

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async amount(@Parent() invoice: PaymentEvmInvoiceModel) {
    const id = invoice.amountId;
    const amount = await this.amountService.getPaymentAmountById({
      id,
    });
    const currency = await this.currencyService.getPaymentCurrencyById({
      id: amount.success?.currencyId || '',
    });

    return { ...amount.success, currency: currency.success };
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async endDate(@Parent() invoice: PaymentEvmInvoiceModel) {
    return new Date(String(invoice.endDate));
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async startDate(@Parent() invoice: PaymentEvmInvoiceModel) {
    return new Date(String(invoice.startDate));
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async createdDate(@Parent() invoice: PaymentEvmInvoiceModel) {
    return new Date(String(invoice.createdDate));
  }

  @ResolveField()
  @UseGuards(GqlAuthGuard)
  async updatedDate(@Parent() invoice: PaymentEvmInvoiceModel) {
    return new Date(String(invoice.updatedDate));
  }
}
