import { config } from './gateway.config';
import { Interval } from '@nestjs/schedule';
import { Injectable, LoggerService, OnModuleInit } from '@nestjs/common';
import {
  readErc20BalanceOf,
  watchErc20TransferEvent,
} from './gateway.generated';
import { getTransactionConfirmations } from '@wagmi/core';
import { PaymentEvmInvoiceService } from '../invoice';
import { getLogger } from '../invoice/invoice.logger';
import { PaymentOperationService } from '../operation';

const CONFIRMATIONS_COUNT = 6;

@Injectable()
export class PaymentGatewayScheduler implements OnModuleInit {
  private readonly logger: LoggerService;

  constructor(
    private readonly invoiceService: PaymentEvmInvoiceService,
    private readonly operationService: PaymentOperationService,
  ) {
    this.logger = getLogger();
  }

  onModuleInit() {
    this.watchErc20TransferEvent();
  }

  watchErc20TransferEvent() {
    console.log('watch');
    watchErc20TransferEvent(config, {
      onLogs: (events) => {
        events.forEach(async (event) => {
          if (event.eventName === 'Transfer') {
            // console.log('event', event);
            const value = parseInt(
              event.args.value ? event.args.value.toString() : '0',
            );
            // console.log('value', Number(value));
            const address = event.args.to as `0x${string}`;
            const invoices =
              await this.invoiceService.getPaymentEvmInvoicesByAddress({
                address,
              });

            if (invoices) {
              for (const invoice of invoices) {
                if (invoice.payedAt && invoice.amount.value === value) {
                  const { id } = invoice;
                  const { transactionHash } = event;
                  await this.invoiceService.updatePaymentEvmInvoiceTransactionHashById(
                    {
                      id,
                      transactionHash,
                    },
                  );
                }
              }
            }
          }
        });
      },
    });
  }

  async readErc20BalanceOf(params: { address: `0x${string}`; args: string[] }) {
    const { address } = params;
    return readErc20BalanceOf(config, { address, args: [address] });
  }

  async getTransactionConfirmations(params: {
    hash: `0x${string}`;
  }): Promise<bigint> {
    const { hash } = params;
    return await getTransactionConfirmations(config, {
      hash,
    });
  }

  @Interval(1000000)
  async checkInvoicesTransactionConfirmationsCount() {
    console.log('check');
    const invoices = await this.invoiceService.getPaymentEvmInvoicesByUnpaid({
      offset: 0,
      limit: 100,
    });
    invoices.forEach(async ({ id, transactionHash, account, amountId }) => {
      const hash = transactionHash as `0x${string}`;
      const confirmationsCount = await this.getTransactionConfirmations({
        hash,
      });
      if (Number(confirmationsCount) >= CONFIRMATIONS_COUNT) {
        await this.invoiceService.updatePaymentEvmInvoiceConfirmedAtById({
          id,
        });
        await this.operationService.createPaymentOperation({
          from: account,
          to: account,
          amountId,
        });
      }
    });
  }
}
/*
@Injectable()
export class PaymentGatewayClient implements OnModuleInit {
  private readonly logger: LoggerService;
  constructor(
    private readonly invoiceService: PaymentEvmInvoiceService,
    private readonly operationService: PaymentOperationService,
  ) {
    this.logger = getLogger();
  }

  onModuleInit() {
    this.watchErc20TransferEvent();
  }

  watchErc20TransferEvent() {
    console.log('watch');
    watchErc20TransferEvent(config, {
      onLogs: (events) => {
        events.forEach(async (event) => {
          if (event.eventName === 'Transfer') {
            console.log('event', event);
            const { value } = event.args;
            console.log('value', Number(value));
            const address = event.args.to as `0x${string}`;
            const invoice =
              await this.invoiceService.getPaymentEvmInvoiceByAddress({
                address,
              });

            if (invoice) {
              const { id } = invoice;
              const { transactionHash } = event;
              await this.invoiceService.updatePaymentEvmInvoiceTransactionHashById(
                {
                  id,
                  transactionHash,
                },
              );
            }
          }
        });
      },
    });
  }

  async readErc20BalanceOf(params: { address: `0x${string}`; args: string[] }) {
    const { address } = params;
    return readErc20BalanceOf(config, { address, args: [address] });
  }

  async getTransactionConfirmations(params: {
    hash: `0x${string}`;
  }): Promise<BigInt> {
    const { hash } = params;
    return await getTransactionConfirmations(config, {
      hash,
    });
  }

  @Interval(10000)
  async checkInvoicesTransactionConfirmationsCount() {
    console.log('check');
    const invoices = await this.invoiceService.getPaymentEvmInvoicesByUnpaid({
      offset: 0,
      limit: 100,
    });
    invoices.forEach(async ({ id, transactionHash, account, amountId }) => {
      const hash = transactionHash as `0x${string}`;
      const confirmationsCount = await this.getTransactionConfirmations({
        hash,
      });
      if (Number(confirmationsCount) >= CONFIRMATIONS_COUNT) {
        await this.invoiceService.updatePaymentEvmInvoiceConfirmedAtById({
          id,
        });
        await this.operationService.createPaymentOperation({
          account,
          income: true,
          amountId,
        });
      }
    });
  }
}
*/
