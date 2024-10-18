import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';

import {
  CreatePaymentCurrencyInput,
  GetPaymentCurrenciesInput,
  PaymentCurrencyModel,
} from './currency.model';
import { getLogger } from './currency.logger';
import { PaymentCurrencyService } from './currency.service';
import { GqlAuthGuard } from '../../auth';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Resolver(() => PaymentCurrencyModel)
export class PaymentCurrencyResolver {
  private readonly logger = getLogger();

  constructor(private readonly currencyService: PaymentCurrencyService) {}

  @Mutation(() => PaymentCurrencyModel)
  @UseGuards(GqlAuthGuard)
  async createPaymentCurrency(
    @Args('createPaymentCurrencyData') input: CreatePaymentCurrencyInput,
  ) {
    const { success } = await this.currencyService.createPaymentCurrency(input);
    if (success) {
      return success;
    }
  }

  @Query(() => [PaymentCurrencyModel])
  @UseGuards(GqlAuthGuard)
  async getPaymentCurrencies(
    @Args('getPaymentCurrenciesData')
    input: GetPaymentCurrenciesInput,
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
