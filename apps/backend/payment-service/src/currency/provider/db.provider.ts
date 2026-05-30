import { Injectable } from '@nestjs/common';
import {
  CreatePaymentCurrencyArgs,
  CreatePaymentCurrencyReturns,
  GetPaymentCurrenciesArgs,
  GetPaymentCurrenciesReturns,
  GetPaymentCurrencyByIdArgs,
  GetPaymentCurrencyByIdReturns,
  createPaymentCurrency,
  getPaymentCurrencies,
  getPaymentCurrencyById,
} from '../../../edgeql/queries';
import { GelService } from '@kvads/gel-module';

@Injectable()
export class PaymentCurrencyDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPaymentCurrency(
    request: CreatePaymentCurrencyArgs,
  ): Promise<CreatePaymentCurrencyReturns> {
    const { id } = await createPaymentCurrency(this.$gel.client, request);
    return { id };
  }

  async getPaymentCurrencyById(
    request: GetPaymentCurrencyByIdArgs,
  ): Promise<GetPaymentCurrencyByIdReturns> {
    return await getPaymentCurrencyById(this.$gel.client, request);
  }

  async getPaymentCurrencies(
    request: GetPaymentCurrenciesArgs,
  ): Promise<GetPaymentCurrenciesReturns> {
    return await getPaymentCurrencies(this.$gel.client, request);
  }
}
