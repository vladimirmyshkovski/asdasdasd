import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './bill.logger';
import { PaymentEvmBillDatabaseProvider } from './provider';
import {
  CreatePaymentEvmBillArgs,
  CreatePaymentEvmBillReturns,
  GetPaymentEvmBillByIdArgs,
  GetPaymentEvmBillByIdReturns,
} from '../../edgeql/queries';

@Injectable()
export class PaymentEvmBillService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly database: PaymentEvmBillDatabaseProvider) {}

  async createPaymentEvmBill(
    args: CreatePaymentEvmBillArgs,
  ): Promise<CreatePaymentEvmBillReturns> {
    return await this.database.createPaymentEvmBill(args);
  }

  async getPaymentEvmBillById(
    args: GetPaymentEvmBillByIdArgs,
  ): Promise<GetPaymentEvmBillByIdReturns> {
    return await this.database.getPaymentEvmBillById(args);
  }
}
