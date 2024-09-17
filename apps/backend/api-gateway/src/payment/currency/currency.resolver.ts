import { UseGuards } from '@nestjs/common';
import { Resolver, Args, Query, Mutation } from '@nestjs/graphql';
import {
  CreatePaymentCurrencyInput,
  GetPaymentCurrenciesInput,
  PaymentCurrencyModel,
} from './currency.model';
import { getLogger } from './currency.logger';
import { PaymentCurrencyService } from './currency.service';
import { GqlAuthGuard, GqlUser } from '../../auth';

@Resolver(() => PaymentCurrencyModel)
export class PaymentCurrencyResolver {
  private readonly logger = getLogger();

  constructor(private readonly currencyService: PaymentCurrencyService) {}

  @Mutation(() => PaymentCurrencyModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentCurrency(
    @Args('createPaymentCurrencyData') input: CreatePaymentCurrencyInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    const { success, error } = await this.currencyService.createPaymentCurrency(
      input,
    );
    if (success) {
      return success;
    }
  }

  @Query(() => [PaymentCurrencyModel])
  @UseGuards(GqlAuthGuard)
  async getPaymentCurrencies(
    @Args('getPaymentCurrenciesData')
    input: GetPaymentCurrenciesInput,
    @GqlUser()
    user: { token: string; account: string },
  ) {
    const { success, error } = await this.currencyService.getPaymentCurrencies(
      input,
    );
    console.log('error', error);
    console.log('success', success);
    if (success) {
      console.log('success in getPaymentCurrencies', success);
      return success.currencies || [];
    }
    return [];
  }
}
