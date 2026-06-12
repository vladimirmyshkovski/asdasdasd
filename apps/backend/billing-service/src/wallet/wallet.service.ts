import { Injectable, Logger } from '@nestjs/common';
import {
  ChargingMode,
  ResourceType,
  TransactionStatus,
  TransactionType,
} from '../common/enums';
import { WalletDatabaseProvider } from './providers/db.provider';
import { LedgerDatabaseProvider } from '../ledger/providers/db.provider';

/**
 * WalletService — business logic for wallet operations:
 * GetWallet, CheckAndConsumeResource, LockEscrowFunds, ReleaseEscrowFunds.
 * Uses WalletDatabaseProvider + LedgerDatabaseProvider (cross-module dependency).
 */
@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    private readonly db: WalletDatabaseProvider,
    private readonly ledgerDb: LedgerDatabaseProvider,
  ) {}

  async checkAndConsumeResource(
    organizationId: string,
    resourceTypeStr: string,
    amount: number,
  ): Promise<{ allowed: boolean; chargingMode: string; reason: string }> {
    this.logger.log(
      `checkAndConsumeResource: org=${organizationId} type=${resourceTypeStr} amount=${amount}`,
    );

    const resourceType = resourceTypeStr as ResourceType;
    if (!Object.values(ResourceType).includes(resourceType as ResourceType)) {
      return {
        allowed: false,
        chargingMode: ChargingMode.Denied,
        reason: 'Invalid resource type',
      };
    }

    let wallet = await this.db.getWalletByOrganizationId(organizationId);
    if (!wallet) {
      await this.db.createWallet(organizationId);
      wallet = await this.db.getWalletByOrganizationId(organizationId);
    }
    if (!wallet) {
      return {
        allowed: false,
        chargingMode: ChargingMode.Denied,
        reason: 'Failed to create wallet',
      };
    }

    const balances: Record<string, number> = JSON.parse(
      wallet.balancesJson || '{}',
    );
    const available = balances[resourceType] ?? 0;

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

      return {
        allowed: true,
        chargingMode: ChargingMode.PayAsYouGo,
        reason: 'OK',
      };
    }

    return {
      allowed: false,
      chargingMode: ChargingMode.Denied,
      reason: 'Insufficient balance',
    };
  }

  async lockEscrowFunds(
    organizationId: string,
    taskId: string,
    resourceTypeStr: string,
    totalAmountCents: number,
  ): Promise<{ locked: boolean; escrowTransactionId: string }> {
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

    return { locked: true, escrowTransactionId: task.id };
  }

  async releaseEscrowFunds(
    taskId: string,
    executorId: string,
    amountCents: number,
    _platformFeeCents: number,
  ): Promise<{ paid: boolean; payoutTransactionId: string }> {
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

    return { paid: true, payoutTransactionId: ledgerEntry.id };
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
