import { LedgerService } from '../src/ledger/ledger.service';
import { bootstrapBillingTestApp, uuid, type BillingTestApp } from './helpers/test-app';

describe('LedgerService (e2e, mocked Gel)', () => {
  let app: BillingTestApp;
  let ledgerService: LedgerService;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(async () => {
    app = await bootstrapBillingTestApp();
    ledgerService = app.module.get(LedgerService);
  });

  afterAll(async () => {
    await app.module.close();
  });

  it('returns ledger entries filtered by [fromUnix, toUnix] window', async () => {
    const orgId = uuid();
    app.mocks.ledgerDb.getLedgerByOrganizationId.mockResolvedValue([
      {
        id: uuid(),
        organizationId: orgId,
        transactionType: 'Credit',
        amountCents: 1000,
        resourceType: 'USD',
        status: 'Completed',
        createdAt: new Date('2026-08-01T00:00:00Z'),
        taskId: '00000000-0000-0000-0000-000000000000',
      },
      {
        id: uuid(),
        organizationId: orgId,
        transactionType: 'Debit',
        amountCents: 200,
        resourceType: 'CmsPosts',
        status: 'Completed',
        createdAt: new Date('2026-08-15T00:00:00Z'),
        taskId: uuid(),
      },
      {
        id: uuid(),
        organizationId: orgId,
        transactionType: 'EscrowLock',
        amountCents: 500,
        resourceType: 'USD',
        status: 'Completed',
        createdAt: new Date('2026-09-01T00:00:00Z'),
        taskId: uuid(),
      },
    ] as never);

    const fromUnix = Math.floor(
      new Date('2026-07-15T00:00:00Z').getTime() / 1000,
    );
    const toUnix = Math.floor(
      new Date('2026-08-31T00:00:00Z').getTime() / 1000,
    );

    const result = await ledgerService.getLedger(orgId, fromUnix, toUnix, 10);

    expect(result.entries).toHaveLength(2);
    expect(result.entries[0].type).toBe('Credit');
    expect(result.entries[0].amount).toBe(1000);
    expect(result.entries[1].type).toBe('Debit');
    expect(result.entries[1].resourceType).toBe('CmsPosts');
  });

  it('returns empty entries when no ledger exists', async () => {
    app.mocks.ledgerDb.getLedgerByOrganizationId.mockResolvedValue([]);
    const result = await ledgerService.getLedger(
      uuid(),
      0,
      Date.now() / 1000,
      10,
    );
    expect(result.entries).toEqual([]);
  });
});
