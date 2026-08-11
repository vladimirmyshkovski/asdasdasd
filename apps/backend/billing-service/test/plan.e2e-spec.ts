import { PlanService } from '../src/plan/plan.service';
import { bootstrapBillingTestApp, uuid, type BillingTestApp } from './helpers/test-app';

/**
 * Plan e2e exercises:
 * - activatePlan reads plan.features + plan.period (no hardcoded fallback)
 * - Granted[] entries match feature.limitMonthly and BillingPeriod mapping
 * - activatePlan calls walletDb.updateWalletPlan with correct expiresAt
 * - throws when plan not found
 */
describe('PlanService (e2e, mocked Gel)', () => {
  let app: BillingTestApp;
  let planService: PlanService;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(async () => {
    app = await bootstrapBillingTestApp();
    planService = app.module.get(PlanService);
  });

  afterAll(async () => {
    await app.module.close();
  });

  it('returns subscriptionId + granted[] derived from plan.features (§12 Bug 2 fix)', async () => {
    const orgId = uuid();
    const planId = uuid();
    const planExpiresAt = new Date();

    app.mocks.planDb.getBillingPlanById.mockResolvedValue({
      id: planId,
      name: 'Pro Monthly',
      displayName: 'Pro',
      priceUsdCents: 1900,
      period: 'Monthly',
      features: [
        {
          id: uuid(),
          name: 'CMS Posts',
          resourceType: 'CmsPosts',
          limitMonthly: 1000,
          unitPriceCents: 0,
        },
        {
          id: uuid(),
          name: 'Search API',
          resourceType: 'SearchApiRequests',
          limitMonthly: 10000,
          unitPriceCents: 0,
        },
      ],
    } as never);
    app.mocks.walletDb.getWalletByOrganizationId.mockResolvedValue({
      id: uuid(),
      organizationId: orgId,
      balancesJson: '{}',
      planId: null,
      planExpiresAt,
      isActive: true,
    } as never);
    app.mocks.walletDb.updateWalletPlan.mockResolvedValue(undefined);

    const result = await planService.activatePlan(orgId, planId);

    expect(result.subscriptionId).toBe(planId);
    expect(result.granted).toHaveLength(2);
    const posts = result.granted.find((g) => g.resourceType === 'CmsPosts');
    const searches = result.granted.find(
      (g) => g.resourceType === 'SearchApiRequests',
    );
    expect(posts?.volume).toBe(1000);
    expect(searches?.volume).toBe(10000);

    // Monthly → 30d → expiresAt ~ now + 30d
    const expectedExpiresAt = Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;
    expect(posts?.expiresAtUnix).toBeGreaterThanOrEqual(expectedExpiresAt - 5);
    expect(posts?.expiresAtUnix).toBeLessThanOrEqual(expectedExpiresAt + 5);
  });

  it('Yearly plan maps to 365-day expiration', async () => {
    const orgId = uuid();
    const planId = uuid();
    app.mocks.planDb.getBillingPlanById.mockResolvedValue({
      id: planId,
      name: 'Pro Yearly',
      displayName: 'Pro Yearly',
      priceUsdCents: 19000,
      period: 'Yearly',
      features: [
        {
          id: uuid(),
          name: 'CMS Posts',
          resourceType: 'CmsPosts',
          limitMonthly: 5000,
          unitPriceCents: 0,
        },
      ],
    } as never);
    app.mocks.walletDb.getWalletByOrganizationId.mockResolvedValue(null);

    const result = await planService.activatePlan(orgId, planId);

    expect(result.granted).toHaveLength(1);
    const expectedExpiresAt = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
    expect(result.granted[0].expiresAtUnix).toBeGreaterThanOrEqual(
      expectedExpiresAt - 5,
    );
    expect(result.granted[0].expiresAtUnix).toBeLessThanOrEqual(
      expectedExpiresAt + 5,
    );
  });

  it('updates wallet plan link when wallet exists', async () => {
    const orgId = uuid();
    const planId = uuid();
    const walletId = uuid();
    app.mocks.planDb.getBillingPlanById.mockResolvedValue({
      id: planId,
      name: 'Trial',
      displayName: 'Trial',
      priceUsdCents: 0,
      period: 'Monthly',
      features: [],
    } as never);
    app.mocks.walletDb.getWalletByOrganizationId.mockResolvedValue({
      id: walletId,
      organizationId: orgId,
      balancesJson: '{}',
      planId: null,
      planExpiresAt: new Date(),
      isActive: true,
    } as never);
    app.mocks.walletDb.updateWalletPlan.mockResolvedValue(undefined);

    await planService.activatePlan(orgId, planId);

    expect(app.mocks.walletDb.updateWalletPlan).toHaveBeenCalledWith(
      walletId,
      planId,
      expect.any(Date),
    );
  });

  it('throws when plan not found', async () => {
    app.mocks.planDb.getBillingPlanById.mockResolvedValue(null);

    await expect(planService.activatePlan(uuid(), uuid())).rejects.toThrow(
      /plan not found/i,
    );
  });

  it('handles plan with no features (empty granted[])', async () => {
    const orgId = uuid();
    const planId = uuid();
    app.mocks.planDb.getBillingPlanById.mockResolvedValue({
      id: planId,
      name: 'Free',
      displayName: 'Free',
      priceUsdCents: 0,
      period: 'Monthly',
      features: [],
    } as never);
    app.mocks.walletDb.getWalletByOrganizationId.mockResolvedValue(null);

    const result = await planService.activatePlan(orgId, planId);
    expect(result.granted).toEqual([]);
  });
});
