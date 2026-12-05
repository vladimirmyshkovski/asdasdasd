import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientGrpc } from '@nestjs/microservices';
import { Metadata } from '@grpc/grpc-js';
import {
  INVOICE_SERVICE_NAME,
  type InvoiceServiceClient,
  type InvoiceServiceController,
} from './proto-exports';
import { parseGRPCResponse } from '../common/helpers';

@Injectable()
export class InvoiceGrpcService implements OnModuleInit {
  private invoiceGrpcService: InvoiceServiceController;

  constructor(
    @Inject(INVOICE_SERVICE_NAME)
    private invoiceGrpcClient: ClientGrpc,
    private readonly config: ConfigService,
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
    const metadata = new Metadata();
    metadata.set(
      'x-internal-webhook-secret',
      this.config.get<string>('billing.internalWebhookSecret') ?? '',
    );

    // Generated client types omit the metadata argument; the runtime
    // unary method forwards it to gRPC.
    const rpc = this.invoiceGrpcService
      .processNowPaymentsWebhook as unknown as (
      request: Parameters<InvoiceServiceClient['processNowPaymentsWebhook']>[0],
      metadata: Metadata,
    ) => ReturnType<InvoiceServiceClient['processNowPaymentsWebhook']>;

    return parseGRPCResponse(
      rpc(
        {
          invoiceId: args.invoiceId,
          paymentStatus: args.paymentStatus,
          paymentId: args.paymentId,
          payAddress: args.payAddress ?? '',
          payAmount: args.payAmount ?? 0,
          payCurrency: args.payCurrency ?? '',
          actuallyPaid: args.actuallyPaid ?? 0,
          orderId: args.orderId ?? '',
        },
        metadata,
      ),
    );
  }
}
