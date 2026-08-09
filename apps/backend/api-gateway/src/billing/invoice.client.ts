import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  INVOICE_SERVICE_NAME,
  type InvoiceServiceController,
} from './proto-exports';
import { parseGRPCResponse } from '../common/helpers';

@Injectable()
export class InvoiceGrpcService implements OnModuleInit {
  private invoiceGrpcService: InvoiceServiceController;

  constructor(
    @Inject(INVOICE_SERVICE_NAME)
    private invoiceGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.invoiceGrpcService =
      this.invoiceGrpcClient.getService<InvoiceServiceController>(
        INVOICE_SERVICE_NAME,
      );
  }

  async createInvoice(args: {
    organizationId: string;
    planId: string;
    amountCents: number;
    payCurrency: string;
    idempotencyKey?: string;
  }) {
    return parseGRPCResponse(
      this.invoiceGrpcService.createInvoice({
        organizationId: args.organizationId,
        planId: args.planId,
        amountCents: args.amountCents,
        payCurrency: args.payCurrency,
        idempotencyKey: args.idempotencyKey ?? '',
      }),
    );
  }

  async processNowPaymentsWebhook(args: {
    invoiceId: string;
    paymentStatus: string;
    paymentId: string;
    payAddress?: string;
    payAmount?: number;
    payCurrency?: string;
    actuallyPaid?: number;
    orderId?: string;
  }) {
    return parseGRPCResponse(
      this.invoiceGrpcService.processNowPaymentsWebhook({
        invoiceId: args.invoiceId,
        paymentStatus: args.paymentStatus,
        paymentId: args.paymentId,
        payAddress: args.payAddress ?? '',
        payAmount: args.payAmount ?? 0,
        payCurrency: args.payCurrency ?? '',
        actuallyPaid: args.actuallyPaid ?? 0,
        orderId: args.orderId ?? '',
      }),
    );
  }
}
