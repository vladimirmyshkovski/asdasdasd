import { Injectable } from '@nestjs/common';
import {
  CreatePaymentAmountArgs,
  CreatePaymentAmountReturns,
  GetPaymentAmountByIdArgs,
  GetPaymentAmountByIdReturns,
  createPaymentAmount,
  getPaymentAmountById,
} from '../../../edgeql/queries';
import { EdgeDBService } from '@kvads/edgedb-module';

@Injectable()
export class PaymentAmountDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPaymentAmount(
    request: CreatePaymentAmountArgs,
  ): Promise<CreatePaymentAmountReturns> {
    const { id } = await createPaymentAmount(this.$edgedb.client, request);
    return { id };
  }

  async getPaymentAmountById(
    request: GetPaymentAmountByIdArgs,
  ): Promise<GetPaymentAmountByIdReturns> {
    return await getPaymentAmountById(this.$edgedb.client, request);
  }
}
