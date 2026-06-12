import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
} from '@nestjs/common';
import { InvoiceGrpcService } from './invoice.client';

@Controller('api/billing/nowpayments')
export class NowPaymentsWebhookController {
  private readonly logger = new Logger(NowPaymentsWebhookController.name);

  constructor(private readonly invoiceClient: InvoiceGrpcService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(@Body() body: any) {
    this.logger.log(`NowPayments webhook received: ${JSON.stringify(body)}`);

    const {
      invoice_id,
      payment_status,
      payment_id,
      pay_address,
      pay_amount,
      pay_currency,
      actually_paid,
      order_id,
    } = body;

    return this.invoiceClient.processNowPaymentsWebhook({
      invoiceId: invoice_id,
      paymentStatus: payment_status,
      paymentId: payment_id,
      payAddress: pay_address,
      payAmount: pay_amount,
      payCurrency: pay_currency,
      actuallyPaid: actually_paid,
      orderId: order_id,
    });
  }
}
