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
import { EdgeDBService } from 'modules/edgedb-module/dist';

@Injectable()
export class PaymentCurrencyDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPaymentCurrency(
    request: CreatePaymentCurrencyArgs,
  ): Promise<CreatePaymentCurrencyReturns> {
    const { id } = await createPaymentCurrency(this.$edgedb.client, request);
    return { id };
  }

  async getPaymentCurrencyById(
    request: GetPaymentCurrencyByIdArgs,
  ): Promise<GetPaymentCurrencyByIdReturns> {
    return await getPaymentCurrencyById(this.$edgedb.client, request);
  }

  async getPaymentCurrencies(
    request: GetPaymentCurrenciesArgs,
  ): Promise<GetPaymentCurrenciesReturns> {
    return await getPaymentCurrencies(this.$edgedb.client, request);
  }
}
