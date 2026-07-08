import { auth } from '../../../auth/auth.interfaces';
import { MockPlanProvider } from './mockPlanProvider';

describe('MockPlanProvider', () => {
  it('returns FREE_PLAN with maxOrganizations = 1 for any account', async () => {
    const provider = new MockPlanProvider();
    const fakeAccount = { id: 'fake-id' } as unknown as auth.Account;

    const plan = await provider.getCurrentPlan(fakeAccount);

    expect(plan.name).toBe('Free');
    expect(plan.maxOrganizations).toBe(1);
  });

  it('ignores the account argument (MVP behavior)', async () => {
    const provider = new MockPlanProvider();
    const emptyAccount = {} as unknown as auth.Account;

    const plan = await provider.getCurrentPlan(emptyAccount);

    expect(plan).toEqual({ name: 'Free', maxOrganizations: 1 });
  });
});
