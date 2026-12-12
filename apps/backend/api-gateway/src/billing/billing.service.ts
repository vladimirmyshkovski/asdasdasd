import { Injectable } from '@nestjs/common';
import type { ServiceError } from '@grpc/grpc-js';
import { getBillingServiceError } from './billing-error.helper';
import { WalletGrpcService } from './wallet.client';
import { LedgerGrpcService } from './ledger.client';
import { PlanGrpcService } from './plan.client';
import { InvoiceGrpcService } from './invoice.client';

@Injectable()
export class BillingService {
  constructor(
    private readonly wallet: WalletGrpcService,
    private readonly ledger: LedgerGrpcService,
    private readonly plan: PlanGrpcService,
    private readonly invoice: InvoiceGrpcService,
  ) {}

  /** Every billing RPC fails through the same status → HTTP mapping. */
  private async call<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      throw getBillingServiceError(error as ServiceError);
    }
  }

  getWallet(args: { organizationId: string; resourceTypes: string[] }) {
    return this.call(() => this.wallet.getWallet(args));
  }

  getLedger(args: {
    organizationId: string;
    fromUnix: number;
    toUnix: number;
    limit: number;
  }) {
    return this.call(() => this.ledger.getLedger(args));
  }

  checkAndConsumeResource(args: {
    organizationId: string;
    resourceType: string;
    amount: number;
    idempotencyKey?: string;
  }) {
    return this.call(() => this.wallet.checkAndConsumeResource(args));
  }

  lockEscrowFunds(args: {
    organizationId: string;
    taskId: string;
    resourceType: string;
    totalAmountCents: number;
    idempotencyKey?: string;
  }) {
    return this.call(() => this.wallet.lockEscrowFunds(args));
  }

  releaseEscrowFunds(args: {
    taskId: string;
    executorId: string;
    amountCents: number;
    platformFeeCents: number;
    idempotencyKey?: string;
  }) {
    return this.call(() => this.wallet.releaseEscrowFunds(args));
  }

  createInvoice(args: {
    organizationId: string;
    planId: string;
    amountCents: number;
    payCurrency: string;
    idempotencyKey?: string;
  }) {
    return this.call(() => this.invoice.createInvoice(args));
  }

  activatePlan(args: { organizationId: string; planId: string }) {
    return this.call(() => this.plan.activatePlan(args));
  }
}
