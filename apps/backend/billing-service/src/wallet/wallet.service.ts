import { Injectable, Logger } from '@nestjs/common';
import {
  ChargingMode,
  ResourceType,
  TransactionStatus,
  TransactionType,
} from '../common/enums';
import { WalletDatabaseProvider } from './providers/db.provider';
import { LedgerDatabaseProvider } from '../ledger/providers/db.provider';
import { IdempotencyService } from '../idempotency/idempotency.service';
import { AuditLogService } from '../audit-log';

/**
 * WalletService — business logic for wallet operations:
 * GetWallet, CheckAndConsumeResource, LockEscrowFunds, ReleaseEscrowFunds.
 *
 * T1-4 audit fix: CheckAndConsumeResource, LockEscrowFunds, and
 * ReleaseEscrowFunds each accept an optional `idempotencyKey`. When
 * provided, the response is cached keyed by (organizationId, key) so
 * client retries with the same key return the original response
 * instead of double-charging.
 *
 * PayoutRequest (ReleaseEscrowFunds) does not carry organizationId
 * directly — the dedup scope is therefore (idempotencyKey) only,
 * which is unique by client-generated UUID construction. A future
 * proto change can carry organizationId for tighter scoping.
 */
@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    private readonly db: WalletDatabaseProvider,
    private readonly ledgerDb: LedgerDatabaseProvider,
    private readonly idempotency: IdempotencyService,
    private readonly auditLog: AuditLogService,
  ) {}

  async checkAndConsumeResource(
    organizationId: string,
    resourceTypeStr: string,
    amount: number,
    idempotencyKey?: string,
  ): Promise<{ allowed: boolean; chargingMode: string; reason: string }> {
    if (idempotencyKey) {
      const cached = await this.idempotency.getCachedResponse(
        organizationId,
        idempotencyKey,
      );
      if (cached) return JSON.parse(cached);
    }

    this.logger.log(
      `checkAndConsumeResource: org=${organizationId} type=${resourceTypeStr} amount=${amount}`,
    );

    const resourceType = resourceTypeStr as ResourceType;
    if (!Object.values(ResourceType).includes(resourceType as ResourceType)) {
      const result = {
        allowed: false,
        chargingMode: ChargingMode.Denied,
        reason: 'Invalid resource type',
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

    let wallet = await this.db.getWalletByOrganizationId(organizationId);
    if (!wallet) {
      await this.db.createWallet(organizationId);
      wallet = await this.db.getWalletByOrganizationId(organizationId);
    }
    if (!wallet) {
      const result = {
        allowed: false,
        chargingMode: ChargingMode.Denied,
        reason: 'Failed to create wallet',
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

    const balances: Record<string, number> = JSON.parse(
      wallet.balancesJson || '{}',
    );
    const available = balances[resourceType] ?? 0;

    let result: {
      allowed: boolean;
      chargingMode: string;
      reason: string;
    };

    if (available >= amount) {
      balances[resourceType] = available - amount;
      await this.db.updateWalletBalances(wallet.id, JSON.stringify(balances));

      await this.ledgerDb.createLedgerEntry({
        organizationId,
        taskId: '00000000-0000-0000-0000-000000000000',
        transactionType: TransactionType.Debit,
        amountCents: amount,
        resourceType,
        status: TransactionStatus.Completed,
        currentBalanceCents: balances[resourceType],
      });

      result = {
        allowed: true,
        chargingMode: ChargingMode.PayAsYouGo,
        reason: 'OK',
      };
    } else {
      result = {
        allowed: false,
        chargingMode: ChargingMode.Denied,
        reason: 'Insufficient balance',
      };
    }

    if (idempotencyKey) {
      await this.idempotency.storeResponse(
        organizationId,
        idempotencyKey,
        result,
      );
    }

    return result;
  }

  async lockEscrowFunds(
    organizationId: string,
    taskId: string,
    resourceTypeStr: string,
    totalAmountCents: number,
    idempotencyKey?: string,
  ): Promise<{ locked: boolean; escrowTransactionId: string }> {
    if (idempotencyKey) {
      const cached = await this.idempotency.getCachedResponse(
        organizationId,
        idempotencyKey,
      );
      if (cached) return JSON.parse(cached);
    }

    this.logger.log(
      `lockEscrowFunds: org=${organizationId} task=${taskId} amount=${totalAmountCents}`,
    );

    const resourceType = resourceTypeStr as ResourceType;
    const task = await this.db.createTask({
      organizationId,
      taskType: 'escrow',
      escrowAmountCents: totalAmountCents,
      resourceType,
      executorId: '00000000-0000-0000-0000-000000000000',
      platformFeeCents: Math.floor(totalAmountCents * 0.1),
    });

    const wallet = await this.db.getWalletByOrganizationId(organizationId);
    if (wallet) {
      const balances: Record<string, number> = JSON.parse(
        wallet.balancesJson || '{}',
      );
      const available = balances[resourceType] ?? 0;

      if (available >= totalAmountCents) {
        balances[resourceType] = available - totalAmountCents;
        await this.db.updateWalletBalances(wallet.id, JSON.stringify(balances));

        await this.ledgerDb.createLedgerEntry({
          organizationId,
          taskId: task.id,
          transactionType: TransactionType.EscrowLock,
          amountCents: totalAmountCents,
          resourceType,
          status: TransactionStatus.Completed,
          currentBalanceCents: balances[resourceType],
        });
      }
    }

    const result = { locked: true, escrowTransactionId: task.id };

    if (idempotencyKey) {
      await this.idempotency.storeResponse(
        organizationId,
        idempotencyKey,
        result,
      );
    }

    await this.auditLog.recordAction({
      actorId: organizationId,
      actorPlatform: 'system:escrow-worker',
      action: 'EscrowLock',
      resourceType: 'Escrow',
      resourceId: task.id,
      amountCents: totalAmountCents,
      metadata: { taskId: task.id, resourceType: resourceTypeStr },
    });

    return result;
  }

  async releaseEscrowFunds(
    taskId: string,
    executorId: string,
    amountCents: number,
    _platformFeeCents: number,
    idempotencyKey?: string,
  ): Promise<{ paid: boolean; payoutTransactionId: string }> {
    if (idempotencyKey) {
      const cached = await this.idempotency.getCachedResponse(
        idempotencyKey,
        idempotencyKey,
      );
      if (cached) return JSON.parse(cached);
    }

    this.logger.log(
      `releaseEscrowFunds: task=${taskId} executor=${executorId} amount=${amountCents}`,
    );

    const ledgerEntry = await this.ledgerDb.createLedgerEntry({
      organizationId: '00000000-0000-0000-0000-000000000000',
      taskId,
      transactionType: TransactionType.EscrowRelease,
      amountCents,
      resourceType: ResourceType.USD,
      status: TransactionStatus.Completed,
      currentBalanceCents: 0,
      executorId,
    });

    await this.db.updateTaskStatus(
      taskId,
      'Completed',
      undefined,
      undefined,
      1,
    );

    const result = { paid: true, payoutTransactionId: ledgerEntry.id };

    if (idempotencyKey) {
      await this.idempotency.storeResponse(
        idempotencyKey,
        idempotencyKey,
        result,
      );
    }

    await this.auditLog.recordAction({
      actorId: executorId,
      actorPlatform: 'system:escrow-worker',
      action: 'EscrowRelease',
      resourceType: 'Escrow',
      resourceId: taskId,
      amountCents,
      metadata: { taskId, executorId },
    });

    return result;
  }

  async getWallet(
    organizationId: string,
    resourceTypes: string[],
  ): Promise<{
    entries: Array<{
      resourceType: string;
      availableAmount: number;
      lockedAmount: number;
      expiresAtUnix: number;
    }>;
  }> {
    this.logger.log(
      `getWallet: org=${organizationId} types=${resourceTypes.join(',')}`,
    );

    const wallet = await this.db.getWalletByOrganizationId(organizationId);
    if (!wallet) {
      return { entries: [] };
    }

    const balances: Record<string, number> = JSON.parse(
      wallet.balancesJson || '{}',
    );
    const expiresAtUnix = Math.floor(wallet.planExpiresAt.getTime() / 1000);

    return {
      entries: resourceTypes.map((rt) => ({
        resourceType: rt,
        availableAmount: balances[rt] ?? 0,
        lockedAmount: 0,
        expiresAtUnix,
      })),
    };
  }
}
