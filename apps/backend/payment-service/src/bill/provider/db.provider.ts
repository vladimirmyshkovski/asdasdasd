import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module/dist';
import {
  createPaymentEvmBill,
  getPaymentEvmBillById,
} from '../../../edgeql/queries';
import type {
  CreatePaymentEvmBillArgs,
  CreatePaymentEvmBillReturns,
  GetPaymentEvmBillByIdArgs,
  GetPaymentEvmBillByIdReturns,
} from '../../../edgeql/queries';

@Injectable()
export class PaymentEvmBillDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPaymentEvmBill(
    args: CreatePaymentEvmBillArgs,
  ): Promise<CreatePaymentEvmBillReturns> {
    return await createPaymentEvmBill(this.$edgedb.client, args);
  }

  async getPaymentEvmBillById(
    args: GetPaymentEvmBillByIdArgs,
  ): Promise<GetPaymentEvmBillByIdReturns> {
    return await getPaymentEvmBillById(this.$edgedb.client, args);
  }
}
