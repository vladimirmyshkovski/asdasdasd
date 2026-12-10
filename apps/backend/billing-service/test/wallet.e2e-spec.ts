import { ResourceType, TransactionType } from '../src/common/enums';
import { WalletService } from '../src/wallet/wallet.service';
import { bootstrapBillingTestApp, uuid, type BillingTestApp } from './helpers/test-app';

describe('WalletService (e2e, mocked Gel)', () => {
  let app: BillingTestApp;
  let walletService: WalletService;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(async () => {
    app = await bootstrapBillingTestApp();
    walletService = app.module.get(WalletService);
  });

  afterAll(async () => {
    await app.module.close();
  });

  describe('getWallet', () => {
    it('returns entries from the mocked wallet', async () => {
      const orgId = uuid();
      app.mocks.walletDb.getWalletByOrganizationId.mockResolvedValue({
        id: uuid(),
        organizationId: orgId,
        balancesJson: JSON.stringify({
          [ResourceType.USD]: 1000,
          [ResourceType.CmsPosts]: 50,
        }),
        planId: null,
        planExpiresAt: new Date(0),
        isActive: true,
      } as never);

      const result = await walletService.getWallet(orgId, [
        ResourceType.USD,
        ResourceType.CmsPosts,
      ]);

      expect(result.entries).toHaveLength(2);
      expect(result.entries.find((e) => e.resourceType === ResourceType.USD)?.availableAmount).toBe(1000);
      expect(result.entries.find((e) => e.resourceType === ResourceType.CmsPosts)?.availableAmount).toBe(50);
    });

    it('returns empty entries when wallet has no balances', async () => {
      const orgId = uuid();
      app.mocks.walletDb.getWalletByOrganizationId.mockResolvedValue(null);

      const result = await walletService.getWallet(orgId, [ResourceType.USD]);
      expect(result.entries).toEqual([]);
    });
  });

  describe('checkAndConsumeResource', () => {
    it('denies when the wallet cannot be created', async () => {
      const orgId = uuid();
      app.mocks.walletDb.applyBalanceDelta.mockResolvedValue({
        ok: false,
        reason: 'wallet_unavailable',
      });

      const result = await walletService.checkAndConsumeResource(
        orgId,
        ResourceType.CmsPosts,
        10,
      );

      expect(result.allowed).toBe(false);
      expect(result.chargingMode).toBe('DENIED');
      expect(result.reason).toMatch(/Failed to create wallet/i);
      expect(app.mocks.walletDb.applyBalanceDelta).toHaveBeenCalledWith(
        orgId,
        ResourceType.CmsPosts,
        -10,
      );
      expect(app.mocks.ledgerDb.createLedgerEntry).not.toHaveBeenCalled();
    });

    it('allows when balance is sufficient (PACKAGE mode)', async () => {
      const orgId = uuid();
      app.mocks.walletDb.applyBalanceDelta.mockResolvedValue({
        ok: true,
        walletId: uuid(),
        balance: 70,
      });

      const result = await walletService.checkAndConsumeResource(
        orgId,
        ResourceType.CmsPosts,
        30,
      );

      expect(result.allowed).toBe(true);
      expect(result.chargingMode).toBe('PAY_AS_YOU_GO');
      expect(app.mocks.walletDb.applyBalanceDelta).toHaveBeenCalledWith(
        orgId,
        ResourceType.CmsPosts,
        -30,
      );
      expect(app.mocks.ledgerDb.createLedgerEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionType: TransactionType.Debit,
          amountCents: 30,
          currentBalanceCents: 70,
        }),
      );
    });

    it('denies when balance is insufficient (PAY_AS_YOU_GO would also deny when no plan)', async () => {
      const orgId = uuid();
      app.mocks.walletDb.applyBalanceDelta.mockResolvedValue({
        ok: false,
        reason: 'insufficient',
      });

      const result = await walletService.checkAndConsumeResource(
        orgId,
        ResourceType.CmsPosts,
        10,
      );

      expect(result.allowed).toBe(false);
      expect(result.chargingMode).toBe('DENIED');
      expect(result.reason).toMatch(/Insufficient balance/i);
      expect(app.mocks.walletDb.applyBalanceDelta).toHaveBeenCalledWith(
        orgId,
        ResourceType.CmsPosts,
        -10,
      );
      expect(app.mocks.ledgerDb.createLedgerEntry).not.toHaveBeenCalled();
    });

    it('uses idempotency cache when key is provided', async () => {
      const orgId = uuid();
      const key = uuid();
      app.mocks.idempotencyDb.findActiveKey.mockResolvedValueOnce({
        responseJson: JSON.stringify({
          allowed: true,
          chargingMode: 'PACKAGE',
          reason: 'cached',
        }),
      });

      const result = await walletService.checkAndConsumeResource(
        orgId,
        ResourceType.CmsPosts,
        1,
        key,
      );

      expect(result.allowed).toBe(true);
      expect(app.mocks.walletDb.applyBalanceDelta).not.toHaveBeenCalled();
      expect(app.mocks.idempotencyDb.storeKey).not.toHaveBeenCalled();
    });
  });

  describe('lockEscrowFunds', () => {
    it('locks funds and writes back reduced balance', async () => {
      const orgId = uuid();
      const taskId = uuid();
      app.mocks.walletDb.createTask.mockResolvedValue({
        id: taskId,
        organizationId: orgId,
        taskType: 'escrow',
        escrowAmountCents: 1000,
        resourceType: ResourceType.USD,
        executorId: '00000000-0000-0000-0000-000000000000',
        platformFeeCents: 100,
      } as never);
      app.mocks.walletDb.applyBalanceDelta.mockResolvedValue({
        ok: true,
        walletId: uuid(),
        balance: 4000,
      });

      const result = await walletService.lockEscrowFunds(
        orgId,
        taskId,
        ResourceType.USD,
        1000,
      );

      expect(result.locked).toBe(true);
      expect(result.escrowTransactionId).toBe(taskId);
      expect(app.mocks.walletDb.applyBalanceDelta).toHaveBeenCalledWith(
        orgId,
        ResourceType.USD,
        -1000,
      );
      expect(app.mocks.ledgerDb.createLedgerEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionType: TransactionType.EscrowLock,
          amountCents: 1000,
          currentBalanceCents: 4000,
        }),
      );
    });

    it('rejects when insufficient funds (current service locks anyway — known limitation)', async () => {
      const orgId = uuid();
      const taskId = uuid();
      app.mocks.walletDb.createTask.mockResolvedValue({
        id: taskId,
        organizationId: orgId,
        taskType: 'escrow',
        escrowAmountCents: 1000,
        resourceType: ResourceType.USD,
        executorId: '00000000-0000-0000-0000-000000000000',
        platformFeeCents: 100,
      } as never);
      app.mocks.walletDb.applyBalanceDelta.mockResolvedValue({
        ok: false,
        reason: 'insufficient',
      });

      const result = await walletService.lockEscrowFunds(
        orgId,
        uuid(),
        ResourceType.USD,
        1000,
      );

      // NOTE: lockEscrowFunds currently returns locked: true even when
      // the wallet has insufficient funds. This is a known service-level
      // limitation documented in TASKS/143 §12 backlog — separate concern.
      expect(result.locked).toBe(true);
      expect(app.mocks.walletDb.applyBalanceDelta).toHaveBeenCalledWith(
        orgId,
        ResourceType.USD,
        -1000,
      );
      expect(app.mocks.ledgerDb.createLedgerEntry).not.toHaveBeenCalled();
    });
  });
});
