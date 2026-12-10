import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule, TestingModuleBuilder } from '@nestjs/testing';
import { WalletModule } from '../../src/wallet/wallet.module';
import { LedgerModule } from '../../src/ledger/ledger.module';
import { PlanModule } from '../../src/plan/plan.module';
import { InvoiceModule } from '../../src/invoice/invoice.module';
import { WalletDatabaseProvider } from '../../src/wallet/providers/db.provider';
import { LedgerDatabaseProvider } from '../../src/ledger/providers/db.provider';
import { InvoiceDatabaseProvider } from '../../src/invoice/providers/db.provider';
import { PlanDatabaseProvider } from '../../src/plan/providers/db.provider';
import { IdempotencyDatabaseProvider } from '../../src/idempotency/providers/db.provider';
import { AuditLogService } from '../../src/audit-log';

type WalletMock = {
  getWalletByOrganizationId: jest.Mock;
  createWallet: jest.Mock;
  updateWalletBalances: jest.Mock;
  applyBalanceDelta: jest.Mock;
  updateWalletPlan: jest.Mock;
  createTask: jest.Mock;
  getPendingTasks: jest.Mock;
  updateTaskStatus: jest.Mock;
};

type LedgerMock = {
  getLedgerByOrganizationId: jest.Mock;
  getLedgerEntryById: jest.Mock;
  createLedgerEntry: jest.Mock;
};

type InvoiceMock = {
  getInvoiceById: jest.Mock;
  getInvoicesByOrganizationId: jest.Mock;
  createInvoice: jest.Mock;
  updateInvoiceStatus: jest.Mock;
  markInvoicePaid: jest.Mock;
  updateInvoiceNowPayments: jest.Mock;
};

type PlanMock = {
  getBillingPlanById: jest.Mock;
  getAllActivePlans: jest.Mock;
};

type IdempotencyMock = {
  findActiveKey: jest.Mock;
  storeKey: jest.Mock;
};

export const mockWalletDb = (): WalletMock => ({
  getWalletByOrganizationId: jest.fn(),
  createWallet: jest.fn(),
  updateWalletBalances: jest.fn(),
  applyBalanceDelta: jest.fn(),
  updateWalletPlan: jest.fn(),
  createTask: jest.fn(),
  getPendingTasks: jest.fn(),
  updateTaskStatus: jest.fn(),
});

export const mockLedgerDb = (): LedgerMock => ({
  getLedgerByOrganizationId: jest.fn(),
  getLedgerEntryById: jest.fn(),
  createLedgerEntry: jest.fn(),
});

export const mockInvoiceDb = (): InvoiceMock => ({
  getInvoiceById: jest.fn(),
  getInvoicesByOrganizationId: jest.fn(),
  createInvoice: jest.fn(),
  updateInvoiceStatus: jest.fn(),
  markInvoicePaid: jest.fn(),
  updateInvoiceNowPayments: jest.fn(),
});

export const mockPlanDb = (): PlanMock => ({
  getBillingPlanById: jest.fn(),
  getAllActivePlans: jest.fn(),
});

export const mockIdempotencyDb = (): IdempotencyMock => ({
  findActiveKey: jest.fn(),
  storeKey: jest.fn(),
});

export type BillingTestMocks = {
  walletDb: WalletMock;
  ledgerDb: LedgerMock;
  invoiceDb: InvoiceMock;
  planDb: PlanMock;
  idempotencyDb: IdempotencyMock;
};

export function buildBillingTestModule(): {
  builder: TestingModuleBuilder;
  mocks: BillingTestMocks;
} {
  const mocks: BillingTestMocks = {
    walletDb: mockWalletDb(),
    ledgerDb: mockLedgerDb(),
    invoiceDb: mockInvoiceDb(),
    planDb: mockPlanDb(),
    idempotencyDb: mockIdempotencyDb(),
  };

  const builder = Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({
        isGlobal: true,
        ignoreEnvFile: true,
        load: [
          () => ({ nowPayments: { internalWebhookSecret: 'test-internal' } }),
        ],
      }),
      WalletModule,
      LedgerModule,
      PlanModule,
      InvoiceModule,
    ],
  })
    .overrideProvider(WalletDatabaseProvider)
    .useValue(mocks.walletDb)
    .overrideProvider(LedgerDatabaseProvider)
    .useValue(mocks.ledgerDb)
    .overrideProvider(InvoiceDatabaseProvider)
    .useValue(mocks.invoiceDb)
    .overrideProvider(PlanDatabaseProvider)
    .useValue(mocks.planDb)
    .overrideProvider(IdempotencyDatabaseProvider)
    .useValue(mocks.idempotencyDb)
    // Audit logging is fire-and-forget and must not open a real Gel connection
    // in these mocked tests (it uses GelService directly, not a DB provider).
    .overrideProvider(AuditLogService)
    .useValue({ recordAction: jest.fn().mockResolvedValue(undefined) });

  return { builder, mocks };
}

export type BillingTestApp = {
  module: TestingModule;
  mocks: BillingTestMocks;
  walletDb: WalletMock;
  ledgerDb: LedgerMock;
  invoiceDb: InvoiceMock;
  planDb: PlanMock;
  idempotencyDb: IdempotencyMock;
};

export async function bootstrapBillingTestApp(): Promise<BillingTestApp> {
  const { builder, mocks } = buildBillingTestModule();
  const module = await builder.compile();
  return {
    module,
    mocks,
    walletDb: mocks.walletDb,
    ledgerDb: mocks.ledgerDb,
    invoiceDb: mocks.invoiceDb,
    planDb: mocks.planDb,
    idempotencyDb: mocks.idempotencyDb,
  };
}

export function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
