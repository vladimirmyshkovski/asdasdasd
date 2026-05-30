import { Injectable } from '@nestjs/common';
import {
  CreatePaymentAmountArgs,
  CreatePaymentAmountReturns,
  GetPaymentAmountByIdArgs,
  GetPaymentAmountByIdReturns,
  createPaymentAmount,
  getPaymentAmountById,
} from '../../../edgeql/queries';
import { GelService } from '@kvads/gel-module';

@Injectable()
export class PaymentAmountDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPaymentAmount(
    request: CreatePaymentAmountArgs,
  ): Promise<CreatePaymentAmountReturns> {
    const { id } = await createPaymentAmount(this.$gel.client, request);
    return { id };
  }

  async getPaymentAmountById(
    request: GetPaymentAmountByIdArgs,
  ): Promise<GetPaymentAmountByIdReturns> {
    return await getPaymentAmountById(this.$gel.client, request);
  }
}
