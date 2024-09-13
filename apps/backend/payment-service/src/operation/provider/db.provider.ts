import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module/dist';
import {
  createPaymentOperation,
  getPaymentOperationById,
  getPaymentOperationsByAccount,
  getPaymentOperationsByAccountAndCurrencyId,
} from '../../../edgeql/queries';
import type {
  CreatePaymentOperationArgs,
  CreatePaymentOperationReturns,
  GetPaymentOperationByIdArgs,
  GetPaymentOperationByIdReturns,
  GetPaymentOperationsByAccountArgs,
  GetPaymentOperationsByAccountReturns,
  GetPaymentOperationsByAccountAndCurrencyIdArgs,
  GetPaymentOperationsByAccountAndCurrencyIdReturns,
} from '../../../edgeql/queries';

@Injectable()
export class PaymentOperationDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPaymentOperation(
    args: CreatePaymentOperationArgs,
  ): Promise<CreatePaymentOperationReturns> {
    return await createPaymentOperation(this.$edgedb.client, args);
  }

  async getPaymentOperationById(
    args: GetPaymentOperationByIdArgs,
  ): Promise<GetPaymentOperationByIdReturns> {
    return await getPaymentOperationById(this.$edgedb.client, args);
  }

  async getPaymentOperationsByAccount(
    args: GetPaymentOperationsByAccountArgs,
  ): Promise<GetPaymentOperationsByAccountReturns> {
    return await getPaymentOperationsByAccount(this.$edgedb.client, args);
  }

  async getPaymentOperationsByAccountAndCurrencyId(
    args: GetPaymentOperationsByAccountAndCurrencyIdArgs,
  ): Promise<GetPaymentOperationsByAccountAndCurrencyIdReturns> {
    return await getPaymentOperationsByAccountAndCurrencyId(
      this.$edgedb.client,
      args,
    );
  }
}
