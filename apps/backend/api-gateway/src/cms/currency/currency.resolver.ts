import { Resolver, Query, Args } from '@nestjs/graphql';
import {
  CreateCurrencyInput,
  CurrencyModel,
  GetCurrenciesInput,
} from './currency.model';
import { logger } from './currency.logger';
import { GqlAuthGuard, GqlUser } from '../../auth';
import { Mutation } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CurrencyService } from './currency.service';

@Resolver(() => CurrencyModel)
export class CurrencyResolver {
  private readonly logger = logger;

  constructor(private readonly currencyService: CurrencyService) {}

  @Mutation((returns) => CurrencyModel)
  @UseGuards(GqlAuthGuard)
  async createCurrency(
    @Args('createCurrencyData') input: CreateCurrencyInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.currencyService.createCurrency(input);
  }

  @Query((returns) => CurrencyModel)
  @UseGuards(GqlAuthGuard)
  async getCurrencies(
    @Args('getCurrenciesData') input: GetCurrenciesInput,
    @GqlUser() user: { token: string; account: string },
  ) {
    return await this.currencyService.getCurrencies(input);
  }
}
