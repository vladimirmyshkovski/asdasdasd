import { Injectable } from '@nestjs/common';
import type { Executor } from 'gel';
import { GelService } from '@kvads/gel-module';
import {
  createWallet,
  getWalletByOrganizationId,
  updateWalletBalances,
  updateWalletPlan,
  createTask,
  getPendingTasks,
  updateTaskStatus,
} from '@edgeql/queries';

/**
 * WalletDatabaseProvider — uses pre-compiled edgeql queries from dbqueries/wallet/*.edgeql.
 * Thin wrapper executing pre-compiled query functions with the gel client.
 */
@Injectable()
export class WalletDatabaseProvider {
  private readonly client;

  constructor(private readonly gel: GelService) {
    this.client = this.gel.client;
  }

  getWalletByOrganizationId(organizationId: string) {
    return getWalletByOrganizationId(this.client, {
      organizationId: organizationId,
    });
  }

  createWallet(organizationId: string) {
    return createWallet(this.client, { organizationId: organizationId });
  }

  updateWalletBalances(id: string, balancesJson: string) {
    return updateWalletBalances(this.client, {
      id,
      balancesJson: balancesJson,
    });
  }

  /**
   * Apply a signed delta to one resource balance inside a transaction.
   * Gel runs the transaction serially and retries it on a serialization
   * conflict, so two concurrent writes to the same wallet cannot lose
   * one of the updates.
   *
   * shortcut: a unique constraint on organizationId is missing, so two
   * concurrent *first* credits can still create two wallets; add the
   * constraint when billing leaves WIP.
   */
  async applyBalanceDelta(
    organizationId: string,
    resourceType: string,
    deltaCents: number,
  ): Promise<
    | { ok: true; walletId: string; balance: number }
    | { ok: false; reason: 'insufficient' | 'wallet_unavailable' }
  > {
    return this.gel.client.transaction(async (tx: Executor) => {
      let wallet = await getWalletByOrganizationId(tx, {
        organizationId: organizationId,
      });
      if (!wallet) {
        await createWallet(tx, { organizationId: organizationId });
        wallet = await getWalletByOrganizationId(tx, {
          organizationId: organizationId,
        });
      }
      if (!wallet) {
        return { ok: false as const, reason: 'wallet_unavailable' as const };
      }

      const balances: Record<string, number> = JSON.parse(
        wallet.balancesJson || '{}',
      );
      const balance = (balances[resourceType] ?? 0) + deltaCents;
      if (balance < 0) {
        return { ok: false as const, reason: 'insufficient' as const };
      }

      balances[resourceType] = balance;
      await updateWalletBalances(tx, {
        id: wallet.id,
        balancesJson: JSON.stringify(balances),
      });
      return { ok: true as const, walletId: wallet.id, balance };
    });
  }

  updateWalletPlan(id: string, planId: string, expiresAt: Date) {
    return updateWalletPlan(this.client, {
      id,
      planId: planId,
      expiresAt: expiresAt,
    });
  }

  // === Task methods (escrow flow) ===

  createTask(input: {
    organizationId: string;
    taskType: string;
    escrowAmountCents: number;
    resourceType: string;
    executorId: string;
    platformFeeCents: number;
  }) {
    return createTask(this.client, {
      organizationId: input.organizationId,
      taskType: input.taskType,
      escrowAmountCents: input.escrowAmountCents,
      resourceType: input.resourceType as
        | 'USD'
        | 'CmsGroups'
        | 'CmsPosts'
        | 'SearchApiRequests',
      executorId: input.executorId,
      platformFeeCents: input.platformFeeCents,
    });
  }

  getPendingTasks() {
    return getPendingTasks(this.client);
  }

  updateTaskStatus(
    id: string,
    status: string,
    error?: string,
    resultJson?: string,
    attempts?: number,
  ) {
    return updateTaskStatus(this.client, {
      id,
      status: status as 'Pending' | 'Processing' | 'Completed' | 'Failed',
      error: error ?? null,
      resultJson: resultJson ?? null,
      attempts: attempts ?? 0,
    });
  }
}
