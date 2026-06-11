import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createLedgerEntry,
  getLedgerByOrganizationId,
  getLedgerEntryById,
} from '@edgeql/queries';

/**
 * LedgerDatabaseProvider — uses pre-compiled edgeql queries from dbqueries/ledger/*.edgeql.
 * Thin wrapper executing pre-compiled query functions with the gel client.
 */
@Injectable()
export class LedgerDatabaseProvider {
  private readonly client;

  constructor(private readonly gel: GelService) {
    this.client = this.gel.client;
  }

  getLedgerByOrganizationId(organizationId: string, limit: number) {
    return getLedgerByOrganizationId(this.client, {
      organization_id: organizationId,
      limit,
    });
  }

  getLedgerEntryById(id: string) {
    return getLedgerEntryById(this.client, { id });
  }

  createLedgerEntry(input: {
    organizationId: string;
    taskId: string;
    transactionType: string;
    amountCents: number;
    resourceType: string;
    status: string;
    currentBalanceCents: number;
    executorId?: string;
    description?: string;
  }) {
    return createLedgerEntry(this.client, {
      organization_id: input.organizationId,
      task_id: input.taskId,
      transaction_type: input.transactionType as
        | 'Credit'
        | 'Debit'
        | 'EscrowLock'
        | 'EscrowRelease'
        | 'Refund',
      amount_cents: input.amountCents,
      resource_type: input.resourceType as
        | 'USD'
        | 'CmsGroups'
        | 'CmsPosts'
        | 'SearchApiRequests',
      status: input.status as 'Pending' | 'Completed' | 'Failed',
      current_balance_cents: input.currentBalanceCents,
      executor_id: input.executorId ?? null,
      description: input.description ?? null,
    });
  }
}
