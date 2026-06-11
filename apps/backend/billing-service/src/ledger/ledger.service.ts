import { Injectable, Logger } from '@nestjs/common';
import { LedgerDatabaseProvider } from './providers/db.provider';

/**
 * LedgerService — business logic for ledger operations: GetLedger.
 */
@Injectable()
export class LedgerService {
  private readonly logger = new Logger(LedgerService.name);

  constructor(private readonly db: LedgerDatabaseProvider) {}

  async getLedger(
    organizationId: string,
    fromUnix: number,
    toUnix: number,
    limit: number,
  ): Promise<{
    entries: Array<{
      id: string;
      type: string;
      resourceType: string;
      amount: number;
      createdAtUnix: number;
      relatedTaskId: string;
      relatedInvoiceId: string;
    }>;
  }> {
    this.logger.log(
      `getLedger: org=${organizationId} from=${fromUnix} to=${toUnix} limit=${limit}`,
    );

    const ledgerEntries = await this.db.getLedgerByOrganizationId(
      organizationId,
      limit,
    );

    return {
      entries: ledgerEntries
        .filter((e: any) => {
          const ts = Math.floor(new Date(e.createdAt).getTime() / 1000);
          return ts >= fromUnix && ts <= toUnix;
        })
        .map((e: any) => ({
          id: e.id,
          type: e.transactionType,
          resourceType: e.resourceType,
          amount: e.amountCents,
          createdAtUnix: Math.floor(new Date(e.createdAt).getTime() / 1000),
          relatedTaskId: e.taskId,
          relatedInvoiceId: '',
        })),
    };
  }
}
