import {
  getPaymentEvmInvoiceById,
  getPaymentEvmInvoicesByAccount,
} from '@kvads/gql/src';
import type { FetchPolicy } from '@apollo/client/core';

const fetchPolicy: FetchPolicy = 'network-only';

/** Invoices are read-only here: the backend has no update/delete yet. */
export async function loadInvoices(token: string) {
  try {
    return (
      (await getPaymentEvmInvoicesByAccount({ token, fetchPolicy })) ?? []
    );
  } catch (error) {
    console.error('invoices list', error);
    return null;
  }
}

export type InvoicesData = NonNullable<Awaited<ReturnType<typeof loadInvoices>>>;

export async function loadInvoice(id: string, token: string) {
  try {
    return (
      (await getPaymentEvmInvoiceById({ id }, { token, fetchPolicy })) ?? null
    );
  } catch {
    return null;
  }
}
