import { Injectable, Logger } from '@nestjs/common';
import { PaymentStatus } from '../common/enums';
import { InvoiceDatabaseProvider } from './providers/db.provider';
import { NowPaymentsService } from '../nowpayments/nowpayments.service';
import { IdempotencyService } from '../idempotency/idempotency.service';

/**
 * InvoiceService — business logic for invoice operations:
 * CreateInvoice, ProcessNowPaymentsWebhook.
 * Uses NowPaymentsService to interact with NowPayments API.
 *
 * T1-4 audit fix: createInvoice accepts an optional `idempotencyKey`.
 * When provided, the response is cached so client retries return the
 * same invoice_id instead of creating duplicate invoices.
 */
@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);

  constructor(
    private readonly db: InvoiceDatabaseProvider,
    private readonly nowPayments: NowPaymentsService,
    private readonly idempotency: IdempotencyService,
  ) {}

  async createInvoice(
    organizationId: string,
    planId: string | null,
    amountCents: number,
    payCurrency: string,
    idempotencyKey?: string,
  ): Promise<{
    invoiceId: string;
    payAddress: string;
    payAmountCents: number;
    paymentId: string;
  }> {
    if (idempotencyKey) {
      const cached = await this.idempotency.getCachedResponse(
        organizationId,
        idempotencyKey,
      );
      if (cached) return JSON.parse(cached);
    }

    this.logger.log(
      `createInvoice: org=${organizationId} plan=${planId} amount=${amountCents} currency=${payCurrency}`,
    );

    const invoice = await this.db.createInvoice({
      organizationId,
      amountCents,
      currencyCode: payCurrency.toUpperCase(),
      status: PaymentStatus.Pending,
      planId: planId ?? undefined,
    });

    const npResult = await this.nowPayments.createPaymentInvoice({
      amount: amountCents / 100,
      currency: payCurrency,
      orderId: invoice.id,
      description: `Billing invoice ${invoice.id}`,
    });

    await this.db.updateInvoiceNowPayments(
      invoice.id,
      npResult.id,
      npResult.payment_url,
    );

    const result = {
      invoiceId: invoice.id,
      payAddress: npResult.payment_url ?? 'https://nowpayments.io/mock',
      payAmountCents: amountCents,
      paymentId: npResult.id ?? `mock_${Date.now()}`,
    };

    if (idempotencyKey) {
      await this.idempotency.storeResponse(
        organizationId,
        idempotencyKey,
        result,
      );
    }

    return result;
  }

  async processNowPaymentsWebhook(payload: {
    invoiceId: string;
    paymentStatus: string;
    paymentId: string;
    payAddress?: string;
    payAmount?: number;
    payCurrency?: string;
    actuallyPaid?: number;
    orderId?: string;
  }): Promise<{ received: boolean; status: string }> {
    this.logger.log(
      `processNowPaymentsWebhook: invoiceId=${payload.invoiceId} status=${payload.paymentStatus}`,
    );

    if (!payload.invoiceId) {
      this.logger.warn('Webhook missing invoiceId');
      return { received: true, status: 'ignored' };
    }

    const statusMap: Record<string, PaymentStatus> = {
      invoice_waiting: PaymentStatus.Pending,
      invoice_paid: PaymentStatus.Paid,
      invoice_partial: PaymentStatus.Partial,
      invoice_cancelled: PaymentStatus.Cancelled,
      invoice_expired: PaymentStatus.Expired,
    };

    const gelStatus = statusMap[payload.paymentStatus] ?? PaymentStatus.Pending;
    await this.db.updateInvoiceStatus(payload.invoiceId, gelStatus);

    if (payload.paymentStatus === 'invoice_paid') {
      this.logger.log(`Invoice ${payload.invoiceId} paid successfully`);
    }

    return { received: true, status: 'processed' };
  }
}
