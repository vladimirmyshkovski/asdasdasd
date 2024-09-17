import { Injectable } from '@nestjs/common';
import { logger } from './currency.logger';
import { PaymentCurrencyDatabaseProvider } from './provider/db.provider';
import {
  CreatePaymentCurrencyArgs,
  CreatePaymentCurrencyReturns,
  GetPaymentCurrenciesArgs,
  GetPaymentCurrenciesReturns,
  GetPaymentCurrencyByIdArgs,
  GetPaymentCurrencyByIdReturns,
} from '../../edgeql/queries';

@Injectable()
export class PaymentCurrencyService {
  private logger = logger;
  constructor(
    private readonly currencyDatabaseProvider: PaymentCurrencyDatabaseProvider,
  ) {}

  async createPaymentCurrency(
    request: CreatePaymentCurrencyArgs,
  ): Promise<CreatePaymentCurrencyReturns> {
    return await this.currencyDatabaseProvider.createPaymentCurrency(request);
  }

  async getPaymentCurrencyById(
    request: GetPaymentCurrencyByIdArgs,
  ): Promise<GetPaymentCurrencyByIdReturns> {
    return await this.currencyDatabaseProvider.getPaymentCurrencyById(request);
  }

  async getPaymentCurrencies(
    request: GetPaymentCurrenciesArgs,
  ): Promise<GetPaymentCurrenciesReturns> {
    return await this.currencyDatabaseProvider.getPaymentCurrencies(request);
  }
}
