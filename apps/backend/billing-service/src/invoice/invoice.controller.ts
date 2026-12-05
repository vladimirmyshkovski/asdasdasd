import { Controller, Logger, UseGuards } from '@nestjs/common';
import {
  InvoiceServiceController,
  InvoiceServiceControllerMethods,
  type InvoiceRequest,
  type InvoiceResponse,
  type NowPaymentsWebhookRequest,
  type NowPaymentsWebhookResponse,
} from '@kvads/proto/target/billing/invoice.pb';
import { InvoiceService } from './invoice.service';
import { InternalWebhookGuard } from './guards/internal-webhook.guard';

/**
 * InvoiceController — implements InvoiceServiceController from generated proto.
 * Uses auth-service pattern: implements + @InvoiceServiceControllerMethods() (no @GrpcMethod).
 */
@Controller()
@InvoiceServiceControllerMethods()
export class InvoiceController implements InvoiceServiceController {
  private readonly logger = new Logger(InvoiceController.name);

  constructor(private readonly invoiceService: InvoiceService) {}

  async createInvoice(request: InvoiceRequest): Promise<InvoiceResponse> {
    return this.invoiceService.createInvoice(
      request.organizationId,
      request.planId,
      request.amountCents,
      request.payCurrency,
      request.idempotencyKey,
    );
  }

  @UseGuards(InternalWebhookGuard)
  async processNowPaymentsWebhook(
    request: NowPaymentsWebhookRequest,
  ): Promise<NowPaymentsWebhookResponse> {
    return this.invoiceService.processNowPaymentsWebhook({
      invoiceId: request.invoiceId,
      paymentStatus: request.paymentStatus,
      paymentId: request.paymentId,
      payAddress: request.payAddress,
      payAmount: request.payAmount,
      payCurrency: request.payCurrency,
      actuallyPaid: request.actuallyPaid,
      orderId: request.orderId,
    });
  }
}
