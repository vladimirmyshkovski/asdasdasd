import { Injectable, LoggerService } from '@nestjs/common';
import {
  CreatePaymentEvmInvoiceRequest,
  CreatePaymentEvmInvoiceSuccessResponse,
} from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import { PaymentAmountService } from '../amount';
import { PaymentCryptoProvider } from '../common';
import { getLogger } from './invoice.logger';
import { PaymentEvmInvoiceDatabaseProvider } from './provider';
import type {
  GetPaymentEvmInvoiceByIdArgs,
  GetPaymentEvmInvoiceByIdReturns,
  GetPaymentEvmInvoicesByAccountArgs,
  GetPaymentEvmInvoicesByAccountReturns,
  GetPaymentEvmInvoicesByAddressArgs,
  GetPaymentEvmInvoicesByAddressReturns,
  GetPaymentEvmInvoicesByUnpaidArgs,
  GetPaymentEvmInvoicesByUnpaidReturns,
  UpdatePaymentEvmInvoiceConfirmedAtByIdArgs,
  UpdatePaymentEvmInvoiceConfirmedAtByIdReturns,
  UpdatePaymentEvmInvoicePayedAtByIdArgs,
  UpdatePaymentEvmInvoicePayedAtByIdReturns,
  UpdatePaymentEvmInvoiceTransactionHashByIdArgs,
  UpdatePaymentEvmInvoiceTransactionHashByIdReturns,
} from '../../edgeql/queries';

interface GetPaymentEvmInvoiceByIdWithAddressReturns
  extends NonNullable<GetPaymentEvmInvoiceByIdReturns> {
  address: string;
}

@Injectable()
export class PaymentEvmInvoiceService {
  private readonly logger: LoggerService;
  constructor(
    private readonly database: PaymentEvmInvoiceDatabaseProvider,
    private readonly crypto: PaymentCryptoProvider,
    private readonly amountService: PaymentAmountService,
  ) {
    this.logger = getLogger();
  }

  async createPaymentEvmInvoice(
    args: CreatePaymentEvmInvoiceRequest,
  ): Promise<CreatePaymentEvmInvoiceSuccessResponse> {
    const { account } = args;
    const invoices = await this.getPaymentEvmInvoicesByAccount({
      account,
    });
    const { currencyId, value } = args;
    const amount = await this.amountService.createPaymentAmount({
      currencyId,
      value,
    });
    const amountId = amount.id;
    console.log('ARGS', args);
    if (invoices && invoices.length > 0) {
      const invoice = invoices[0];
      const { address, privateKey } = invoice;
      return await this.database.createPaymentEvmInvoice({
        account,
        amountId,
        address,
        privateKey,
        transactionHash: '',
        startDate: '2024-12-27T23:59:59-07:00',
        endDate: '2025-12-27T23:59:59-07:00',
      });
    }
    try {
      const { address, privateKey } = await this.crypto.generateKeypair();
      return await this.database.createPaymentEvmInvoice({
        account,
        amountId,
        address,
        privateKey,
        transactionHash: '',
        startDate: '2024-12-27T23:59:59-07:00',
        endDate: '2025-12-27T23:59:59-07:00',
      });
    } catch (error) {
      console.error('error', error);
    }
    throw new Error();
  }

  async getPaymentEvmInvoicesByAddress(
    args: GetPaymentEvmInvoicesByAddressArgs,
  ): Promise<GetPaymentEvmInvoicesByAddressReturns> {
    const invoice = await this.database.getPaymentEvmInvoicesByAddress(args);
    if (invoice) {
      return invoice;
    }
    throw new Error();
  }

  async getPaymentEvmInvoiceById(
    args: GetPaymentEvmInvoiceByIdArgs,
  ): Promise<GetPaymentEvmInvoiceByIdWithAddressReturns> {
    const invoice = await this.database.getPaymentEvmInvoiceById(args);
    if (invoice) {
      return invoice;
    }
    throw Error();
  }

  async updatePaymentEvmInvoiceTransactionHashById(
    args: UpdatePaymentEvmInvoiceTransactionHashByIdArgs,
  ): Promise<UpdatePaymentEvmInvoiceTransactionHashByIdReturns> {
    return await this.database.updatePaymentEvmInvoiceTransactionHashById(args);
  }

  async updatePaymentEvmInvoicePayedAtById(
    args: UpdatePaymentEvmInvoicePayedAtByIdArgs,
  ): Promise<UpdatePaymentEvmInvoicePayedAtByIdReturns> {
    return await this.database.updatePaymentEvmInvoicePayedAtById(args);
  }

  async updatePaymentEvmInvoiceConfirmedAtById(
    args: UpdatePaymentEvmInvoiceConfirmedAtByIdArgs,
  ): Promise<UpdatePaymentEvmInvoiceConfirmedAtByIdReturns> {
    return await this.database.updatePaymentEvmInvoiceConfirmedAtById(args);
  }

  async getPaymentEvmInvoicesByUnpaid(
    args: GetPaymentEvmInvoicesByUnpaidArgs,
  ): Promise<GetPaymentEvmInvoicesByUnpaidReturns> {
    return await this.database.getPaymentEvmInvoicesByUnpaid(args);
  }

  async getPaymentEvmInvoicesByAccount(
    args: GetPaymentEvmInvoicesByAccountArgs,
  ): Promise<GetPaymentEvmInvoicesByAccountReturns> {
    return await this.database.getPaymentEvmInvoicesByAccount(args);
  }
}
