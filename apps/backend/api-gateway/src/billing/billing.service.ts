import { Injectable } from '@nestjs/common';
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

  getWallet(args: { organizationId: string; resourceTypes: string[] }) {
    return this.wallet.getWallet(args);
  }

  getLedger(args: {
    organizationId: string;
    fromUnix: number;
    toUnix: number;
    limit: number;
  }) {
    return this.ledger.getLedger(args);
  }

  checkAndConsumeResource(args: {
    organizationId: string;
    resourceType: string;
    amount: number;
    idempotencyKey?: string;
  }) {
    return this.wallet.checkAndConsumeResource(args);
  }

  lockEscrowFunds(args: {
    organizationId: string;
    taskId: string;
    resourceType: string;
    totalAmountCents: number;
    idempotencyKey?: string;
  }) {
    return this.wallet.lockEscrowFunds(args);
  }

  releaseEscrowFunds(args: {
    taskId: string;
    executorId: string;
    amountCents: number;
    platformFeeCents: number;
    idempotencyKey?: string;
  }) {
    return this.wallet.releaseEscrowFunds(args);
  }

  createInvoice(args: {
    organizationId: string;
    planId: string;
    amountCents: number;
    payCurrency: string;
    idempotencyKey?: string;
  }) {
    return this.invoice.createInvoice(args);
  }

  activatePlan(args: { organizationId: string; planId: string }) {
    return this.plan.activatePlan(args);
  }
}
