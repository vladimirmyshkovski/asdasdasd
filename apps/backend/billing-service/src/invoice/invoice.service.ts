import { Injectable, Logger } from '@nestjs/common';
import {
  PaymentStatus,
  ResourceType,
  TransactionStatus,
  TransactionType,
} from '../common/enums';
import { InvoiceDatabaseProvider } from './providers/db.provider';
import { NowPaymentsService } from '../nowpayments/nowpayments.service';
import { IdempotencyService } from '../idempotency/idempotency.service';
import { WalletDatabaseProvider } from '../wallet/providers/db.provider';
import { LedgerDatabaseProvider } from '../ledger/providers/db.provider';
import { AuditLogService } from '../audit-log';

/**
 * InvoiceService — business logic for invoice operations:
 * CreateInvoice, ProcessNowPaymentsWebhook.
 * Uses NowPaymentsService to interact with NowPayments API.
 *
 * T1-4 audit fix: createInvoice accepts an optional `idempotencyKey`.
 * When provided, the response is cached so client retries return the
 * same invoice_id instead of creating duplicate invoices.
 *
 * §12 architectural bug fix: processNowPaymentsWebhook now credits
 * OrganizationResourceWallet and inserts a Credit TransactionLedger
 * entry on `invoice_paid` — previously no money flowed to the org.
 */
@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);

  constructor(
    private readonly db: InvoiceDatabaseProvider,
    private readonly nowPayments: NowPaymentsService,
    private readonly idempotency: IdempotencyService,
    private readonly walletDb: WalletDatabaseProvider,
    private readonly ledgerDb: LedgerDatabaseProvider,
    private readonly auditLog: AuditLogService,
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

    await this.auditLog.recordAction({
      actorId: organizationId,
      actorPlatform: 'api-gateway',
      action: 'InvoiceCreate',
      resourceType: 'PaymentInvoice',
      resourceId: invoice.id,
      paymentInvoiceId: invoice.id,
      amountCents,
      currencyCode: payCurrency,
      metadata: { planId, organizationId },
    });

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

    if (payload.paymentStatus === 'invoice_paid') {
      // Atomic transition prevents duplicate/replayed webhooks from
      // double-crediting the wallet. Only the first caller gets a row.
      const markedPaid = await this.db.markInvoicePaid(payload.invoiceId);
      if (!markedPaid) {
        this.logger.warn(
          `processNowPaymentsWebhook: duplicate invoice_paid for ${payload.invoiceId}`,
        );
        return { received: true, status: 'duplicate' };
      }
      await this.creditWalletOnPayment(payload.invoiceId);
    } else {
      const gelStatus =
        statusMap[payload.paymentStatus] ?? PaymentStatus.Pending;
      await this.db.updateInvoiceStatus(payload.invoiceId, gelStatus);
    }

    const actionByStatus: Record<
      string,
      | 'InvoicePaid'
      | 'InvoicePartial'
      | 'InvoiceCancelled'
      | 'InvoiceExpired'
      | 'InvoiceWebhookReceived'
    > = {
      invoice_paid: 'InvoicePaid',
      invoice_partial: 'InvoicePartial',
      invoice_cancelled: 'InvoiceCancelled',
      invoice_expired: 'InvoiceExpired',
    };
    await this.auditLog.recordAction({
      actorPlatform: 'nowpayments',
      action: actionByStatus[payload.paymentStatus] ?? 'InvoiceWebhookReceived',
      resourceType: 'PaymentInvoice',
      resourceId: payload.invoiceId,
      paymentInvoiceId: payload.invoiceId,
      amountCents: payload.payAmount
        ? Math.round(payload.payAmount * 100)
        : undefined,
      currencyCode: payload.payCurrency,
      metadata: {
        nowpaymentsPaymentId: payload.paymentId,
        paymentStatus: payload.paymentStatus,
        payAddress: payload.payAddress,
        actuallyPaid: payload.actuallyPaid,
      },
    });

    return { received: true, status: 'processed' };
  }

  /**
   * Credit the org's wallet and insert a Completed Credit ledger entry.
   * The balance delta is applied inside a transaction, so concurrent
   * webhooks for different invoices cannot overwrite each other; the
   * same invoice cannot be credited twice because `markInvoicePaid` is
   * an atomic status transition.
   */
  private async creditWalletOnPayment(invoiceId: string): Promise<void> {
    const invoice = await this.db.getInvoiceById(invoiceId);
    if (!invoice) {
      this.logger.warn(`creditWalletOnPayment: invoice ${invoiceId} not found`);
      return;
    }

    const credit = await this.walletDb.applyBalanceDelta(
      invoice.organizationId,
      ResourceType.USD,
      invoice.amountCents,
    );
    if (!credit.ok) {
      this.logger.error(
        `creditWalletOnPayment: cannot credit org ${invoice.organizationId} (${credit.reason})`,
      );
      return;
    }

    await this.ledgerDb.createLedgerEntry({
      organizationId: invoice.organizationId,
      taskId: '00000000-0000-0000-0000-000000000000',
      transactionType: TransactionType.Credit,
      amountCents: invoice.amountCents,
      resourceType: ResourceType.USD,
      status: TransactionStatus.Completed,
      currentBalanceCents: credit.balance,
      description: `Invoice ${invoiceId} paid via NowPayments`,
    });

    this.logger.log(
      `Invoice ${invoiceId} paid — credited ${invoice.amountCents} cents to org ${invoice.organizationId}`,
    );
  }
}
