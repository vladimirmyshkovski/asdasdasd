import { Injectable } from '@nestjs/common';
import { logger } from './currency.logger';
import { CurrencyDatabaseProvider } from './provider/db.provider';
import {
  CreateCurrencyArgs,
  CreateCurrencyReturns,
  GetCurrenciesArgs,
  GetCurrenciesReturns,
} from '../../edgeql/queries';

@Injectable()
export class CurrencyService {
  private logger = logger;
  constructor(
    private readonly currencyDatabaseProvider: CurrencyDatabaseProvider,
  ) {}

  async createCurrency(
    request: CreateCurrencyArgs,
  ): Promise<CreateCurrencyReturns> {
    return await this.currencyDatabaseProvider.createCurrency(request);
  }

  async getCurrencies(
    request: GetCurrenciesArgs,
  ): Promise<GetCurrenciesReturns> {
    return await this.currencyDatabaseProvider.getCurrencies(request);
  }
}
