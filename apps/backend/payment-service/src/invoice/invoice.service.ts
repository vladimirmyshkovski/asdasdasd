import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { getLogger } from './invoice.logger';
import { PaymentEvmInvoiceDatabaseProvider } from './provider';
import type {
  CreatePaymentEvmInvoiceArgs,
  CreatePaymentEvmInvoiceReturns,
  GetPaymentEvmInvoicesByAddressArgs,
  GetPaymentEvmInvoicesByAddressReturns,
  GetPaymentEvmInvoiceByIdArgs,
  GetPaymentEvmInvoiceByIdReturns,
  GetPaymentEvmInvoicesByAccountArgs,
  GetPaymentEvmInvoicesByAccountReturns,
  GetPaymentEvmInvoicesByUnpaidArgs,
  GetPaymentEvmInvoicesByUnpaidReturns,
  UpdatePaymentEvmInvoiceConfirmedAtByIdArgs,
  UpdatePaymentEvmInvoiceConfirmedAtByIdReturns,
  UpdatePaymentEvmInvoicePayedAtByIdArgs,
  UpdatePaymentEvmInvoicePayedAtByIdReturns,
  UpdatePaymentEvmInvoiceTransactionHashByIdArgs,
  UpdatePaymentEvmInvoiceTransactionHashByIdReturns,
} from '../../edgeql/queries';
import { PaymentCryptoProvider } from '../common';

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
  ) {
    this.logger = getLogger();
  }

  async createPaymentEvmInvoice(
    args: CreatePaymentEvmInvoiceArgs,
  ): Promise<CreatePaymentEvmInvoiceReturns> {
    const invoices = await this.getPaymentEvmInvoicesByAccount({
      account: args.account,
    });
    if (invoices && invoices.length > 0) {
      const invoice = invoices[0];
      const { address, privateKey } = invoice;
      return await this.database.createPaymentEvmInvoice({
        ...args,
        address,
        privateKey,
      });
    }
    const { address, privateKey } = await this.crypto.generateKeypair();
    return await this.database.createPaymentEvmInvoice({
      ...args,
      address,
      privateKey,
    });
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
