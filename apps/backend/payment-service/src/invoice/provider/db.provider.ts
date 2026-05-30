import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createPaymentEvmInvoice,
  getPaymentEvmInvoiceById,
  getPaymentEvmInvoicesByAccount,
  getPaymentEvmInvoicesByAddress,
  getPaymentEvmInvoicesByUnpaid,
  updatePaymentEvmInvoiceTransactionHashById,
  updatePaymentEvmInvoiceConfirmedAtById,
  updatePaymentEvmInvoicePayedAtById,
} from '../../../edgeql/queries';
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
} from '../../../edgeql/queries';

@Injectable()
export class PaymentEvmInvoiceDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPaymentEvmInvoice(
    args: CreatePaymentEvmInvoiceArgs,
  ): Promise<CreatePaymentEvmInvoiceReturns> {
    return await createPaymentEvmInvoice(this.$gel.client, args);
  }

  async getPaymentEvmInvoiceById(
    args: GetPaymentEvmInvoiceByIdArgs,
  ): Promise<GetPaymentEvmInvoiceByIdReturns> {
    return await getPaymentEvmInvoiceById(this.$gel.client, args);
  }

  async getPaymentEvmInvoicesByAddress(
    args: GetPaymentEvmInvoicesByAddressArgs,
  ): Promise<GetPaymentEvmInvoicesByAddressReturns> {
    return await getPaymentEvmInvoicesByAddress(this.$gel.client, args);
  }

  async getPaymentEvmInvoicesByAccount(
    args: GetPaymentEvmInvoicesByAccountArgs,
  ): Promise<GetPaymentEvmInvoicesByAccountReturns> {
    return await getPaymentEvmInvoicesByAccount(this.$gel.client, args);
  }

  async getPaymentEvmInvoicesByUnpaid(
    args: GetPaymentEvmInvoicesByUnpaidArgs,
  ): Promise<GetPaymentEvmInvoicesByUnpaidReturns> {
    return await getPaymentEvmInvoicesByUnpaid(this.$gel.client, args);
  }

  async updatePaymentEvmInvoiceTransactionHashById(
    args: UpdatePaymentEvmInvoiceTransactionHashByIdArgs,
  ): Promise<UpdatePaymentEvmInvoiceTransactionHashByIdReturns> {
    return await updatePaymentEvmInvoiceTransactionHashById(
      this.$gel.client,
      args,
    );
  }

  async updatePaymentEvmInvoiceConfirmedAtById(
    args: UpdatePaymentEvmInvoiceConfirmedAtByIdArgs,
  ): Promise<UpdatePaymentEvmInvoiceConfirmedAtByIdReturns> {
    return await updatePaymentEvmInvoiceConfirmedAtById(
      this.$gel.client,
      args,
    );
  }

  async updatePaymentEvmInvoicePayedAtById(
    args: UpdatePaymentEvmInvoicePayedAtByIdArgs,
  ): Promise<UpdatePaymentEvmInvoicePayedAtByIdReturns> {
    return await updatePaymentEvmInvoicePayedAtById(this.$gel.client, args);
  }
}
