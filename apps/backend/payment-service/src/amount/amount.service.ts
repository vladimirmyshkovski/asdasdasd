import { Injectable } from '@nestjs/common';
import { logger } from './amount.logger';
import { PaymentAmountDatabaseProvider } from './provider';
import {
  CreatePaymentAmountArgs,
  CreatePaymentAmountReturns,
  GetPaymentAmountByIdArgs,
  GetPaymentAmountByIdReturns,
} from '../../edgeql/queries';

@Injectable()
export class PaymentAmountService {
  private logger = logger;
  constructor(
    private readonly amountDatabaseProvider: PaymentAmountDatabaseProvider,
  ) {}

  async createPaymentAmount(
    request: CreatePaymentAmountArgs,
  ): Promise<CreatePaymentAmountReturns> {
    return await this.amountDatabaseProvider.createPaymentAmount(request);
  }

  async getPaymentAmountById(
    request: GetPaymentAmountByIdArgs,
  ): Promise<GetPaymentAmountByIdReturns> {
    return await this.amountDatabaseProvider.getPaymentAmountById(request);
  }
}
