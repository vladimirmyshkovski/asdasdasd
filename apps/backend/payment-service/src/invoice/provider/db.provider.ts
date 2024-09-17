import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module/dist';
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
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPaymentEvmInvoice(
    args: CreatePaymentEvmInvoiceArgs,
  ): Promise<CreatePaymentEvmInvoiceReturns> {
    return await createPaymentEvmInvoice(this.$edgedb.client, args);
  }

  async getPaymentEvmInvoiceById(
    args: GetPaymentEvmInvoiceByIdArgs,
  ): Promise<GetPaymentEvmInvoiceByIdReturns> {
    return await getPaymentEvmInvoiceById(this.$edgedb.client, args);
  }

  async getPaymentEvmInvoicesByAddress(
    args: GetPaymentEvmInvoicesByAddressArgs,
  ): Promise<GetPaymentEvmInvoicesByAddressReturns> {
    return await getPaymentEvmInvoicesByAddress(this.$edgedb.client, args);
  }

  async getPaymentEvmInvoicesByAccount(
    args: GetPaymentEvmInvoicesByAccountArgs,
  ): Promise<GetPaymentEvmInvoicesByAccountReturns> {
    return await getPaymentEvmInvoicesByAccount(this.$edgedb.client, args);
  }

  async getPaymentEvmInvoicesByUnpaid(
    args: GetPaymentEvmInvoicesByUnpaidArgs,
  ): Promise<GetPaymentEvmInvoicesByUnpaidReturns> {
    return await getPaymentEvmInvoicesByUnpaid(this.$edgedb.client, args);
  }

  async updatePaymentEvmInvoiceTransactionHashById(
    args: UpdatePaymentEvmInvoiceTransactionHashByIdArgs,
  ): Promise<UpdatePaymentEvmInvoiceTransactionHashByIdReturns> {
    return await updatePaymentEvmInvoiceTransactionHashById(
      this.$edgedb.client,
      args,
    );
  }

  async updatePaymentEvmInvoiceConfirmedAtById(
    args: UpdatePaymentEvmInvoiceConfirmedAtByIdArgs,
  ): Promise<UpdatePaymentEvmInvoiceConfirmedAtByIdReturns> {
    return await updatePaymentEvmInvoiceConfirmedAtById(
      this.$edgedb.client,
      args,
    );
  }

  async updatePaymentEvmInvoicePayedAtById(
    args: UpdatePaymentEvmInvoicePayedAtByIdArgs,
  ): Promise<UpdatePaymentEvmInvoicePayedAtByIdReturns> {
    return await updatePaymentEvmInvoicePayedAtById(this.$edgedb.client, args);
  }
}
