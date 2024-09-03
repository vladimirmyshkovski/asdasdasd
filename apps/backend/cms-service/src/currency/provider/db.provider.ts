import { Injectable } from '@nestjs/common';
import {
  CreateCurrencyArgs,
  CreateCurrencyReturns,
  GetCurrenciesArgs,
  GetCurrenciesReturns,
  createCurrency,
  getCurrencies,
} from '../../../edgeql/queries';
import { EdgeDBService } from 'modules/edgedb-module/dist';

@Injectable()
export class CurrencyDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createCurrency(
    request: CreateCurrencyArgs,
  ): Promise<CreateCurrencyReturns> {
    const { id } = await createCurrency(this.$edgedb.client, request);
    return { id };
  }

  async getCurrencies(
    request: GetCurrenciesArgs,
  ): Promise<GetCurrenciesReturns> {
    return await getCurrencies(this.$edgedb.client, request);
  }
}
