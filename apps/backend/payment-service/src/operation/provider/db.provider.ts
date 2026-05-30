import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createPaymentOperation,
  getPaymentOperationById,
  getPaymentOperationsByAccount,
  getPaymentOperationsByAccountAndCurrencyId,
  getPaymentOperationsByAccountTotalIncome,
  getPaymentOperationsByAccountTotalOutcome,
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
  GetPaymentOperationsByAccountTotalIncomeArgs,
  GetPaymentOperationsByAccountTotalIncomeReturns,
  GetPaymentOperationsByAccountTotalOutcomeReturns,
  GetPaymentOperationsByAccountTotalOutcomeArgs,
} from '../../../edgeql/queries';

@Injectable()
export class PaymentOperationDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPaymentOperation(
    args: CreatePaymentOperationArgs,
  ): Promise<CreatePaymentOperationReturns> {
    return await createPaymentOperation(this.$gel.client, args);
  }

  async getPaymentOperationById(
    args: GetPaymentOperationByIdArgs,
  ): Promise<GetPaymentOperationByIdReturns> {
    return await getPaymentOperationById(this.$gel.client, args);
  }

  async getPaymentOperationsByAccount(
    args: GetPaymentOperationsByAccountArgs,
  ): Promise<GetPaymentOperationsByAccountReturns> {
    return await getPaymentOperationsByAccount(this.$gel.client, args);
  }

  async getPaymentOperationsByAccountAndCurrencyId(
    args: GetPaymentOperationsByAccountAndCurrencyIdArgs,
  ): Promise<GetPaymentOperationsByAccountAndCurrencyIdReturns> {
    return await getPaymentOperationsByAccountAndCurrencyId(
      this.$gel.client,
      args,
    );
  }

  async getPaymentOperationsByAccountTotalIncome(
    args: GetPaymentOperationsByAccountTotalIncomeArgs,
  ): Promise<GetPaymentOperationsByAccountTotalIncomeReturns> {
    return await getPaymentOperationsByAccountTotalIncome(
      this.$gel.client,
      args,
    );
  }

  async getPaymentOperationsByAccountTotalOutcome(
    args: GetPaymentOperationsByAccountTotalOutcomeArgs,
  ): Promise<GetPaymentOperationsByAccountTotalOutcomeReturns> {
    return await getPaymentOperationsByAccountTotalOutcome(
      this.$gel.client,
      args,
    );
  }
}
