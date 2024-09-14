import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { getLogger } from './invoice.logger';
import { PaymentEvmInvoiceDatabaseProvider } from './provider';
import type {
  CreatePaymentEvmInvoiceArgs,
  CreatePaymentEvmInvoiceReturns,
  GetPaymentEvmInvoiceByAddressArgs,
  GetPaymentEvmInvoiceByAddressReturns,
  GetPaymentEvmInvoiceByIdArgs,
  GetPaymentEvmInvoiceByIdReturns,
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
    return await this.database.createPaymentEvmInvoice(args);
  }

  async getPaymentEvmInvoiceByAddress(
    args: GetPaymentEvmInvoiceByAddressArgs,
  ): Promise<GetPaymentEvmInvoiceByAddressReturns> {
    const invoice = await this.database.getPaymentEvmInvoiceByAddress(args);
    if (invoice) {
      // const privateKey = invoice?.privateKey?.toString() as `0x${string}`;
      /*
      const { address } = (await this.gateway.privateKeyToAccount(
        privateKey,
      )) as { address: `0x${string}` };
      */
      // const address = invoice.address.toString() || '';
      /*
      const account = invoice.account.toString() || '';
      const chainId = invoice.chainId.toString() || '';
      const txHash = invoice.txHash?.toString() || '';
      const amount = invoice.amount || {
        value: 0,
        currency: { name: '', symbol: '' },
      };
      */
      return {
        ...invoice,
        // id: args.id,
        // account,
        //amount,
        // address: '',
        // chainId,
        // txHash,
        // privateKey,
      };
    }
    return null;
  }

  async getPaymentEvmInvoiceById(
    args: GetPaymentEvmInvoiceByIdArgs,
  ): Promise<GetPaymentEvmInvoiceByIdWithAddressReturns> {
    const invoice = await this.database.getPaymentEvmInvoiceById(args);
    if (invoice) {
      const privateKey = invoice?.privateKey?.toString() as `0x${string}`;
      /*
      const { address } = (await this.gateway.privateKeyToAccount(
        privateKey,
      )) as { address: `0x${string}` };
      */
      // const address = invoice.address.toString() || '';
      const account = invoice.account.toString() || '';
      const chainId = invoice.chainId.toString() || '';
      const amount = invoice.amount || {
        value: 0,
        currency: { name: '', symbol: '' },
      };
      return {
        ...invoice,
        // id: args.id,
        // account,
        // amount,
        // address: '',
        // chainId,
        // txHash,
        // privateKey,
      };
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
  /*
  async checkPainInvoiceId(params: { id: string }) {
    const { id } = params;
    const invoice = await this.getPaymentEvmInvoiceById({ id });
  }
  */

  async getPaymentEvmInvoicesByUnpaid(
    args: GetPaymentEvmInvoicesByUnpaidArgs,
  ): Promise<GetPaymentEvmInvoicesByUnpaidReturns> {
    return await this.database.getPaymentEvmInvoicesByUnpaid(args);
  }
}
