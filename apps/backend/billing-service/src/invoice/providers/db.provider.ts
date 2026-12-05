import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createInvoice,
  getInvoiceById,
  getInvoicesByOrganizationId,
  markInvoicePaid,
  updateInvoiceNowPayments,
  updateInvoiceStatus,
} from '@edgeql/queries';

/**
 * InvoiceDatabaseProvider — uses pre-compiled edgeql queries from dbqueries/invoice/*.edgeql.
 * Thin wrapper executing pre-compiled query functions with the gel client.
 */
@Injectable()
export class InvoiceDatabaseProvider {
  private readonly client;

  constructor(private readonly gel: GelService) {
    this.client = this.gel.client;
  }

  getInvoiceById(id: string) {
    return getInvoiceById(this.client, { id });
  }

  getInvoicesByOrganizationId(organizationId: string, limit: number) {
    return getInvoicesByOrganizationId(this.client, {
      organization_id: organizationId,
      limit,
    });
  }

  createInvoice(input: {
    organizationId: string;
    amountCents: number;
    currencyCode: string;
    status: string;
    planId?: string;
  }) {
    return createInvoice(this.client, {
      organization_id: input.organizationId,
      amount_cents: input.amountCents,
      currency_code: input.currencyCode,
      status: input.status as
        | 'Pending'
        | 'Paid'
        | 'Partial'
        | 'Cancelled'
        | 'Expired',
      plan_id: input.planId ?? null,
    });
  }

  /**
   * Atomically transition an invoice to Paid. Returns null when the
   * invoice was already Paid (duplicate webhook) or does not exist.
   */
  markInvoicePaid(id: string) {
    return markInvoicePaid(this.client, { id });
  }

  updateInvoiceStatus(id: string, status: string) {
    return updateInvoiceStatus(this.client, {
      id,
      status: status as
        | 'Pending'
        | 'Paid'
        | 'Partial'
        | 'Cancelled'
        | 'Expired',
    });
  }

  updateInvoiceNowPayments(
    id: string,
    npInvoiceId: string,
    npPaymentUrl: string,
  ) {
    return updateInvoiceNowPayments(this.client, {
      id,
      np_invoice_id: npInvoiceId,
      np_payment_url: npPaymentUrl,
    });
  }
}
