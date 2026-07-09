import { Injectable } from '@nestjs/common';
import { auth } from '../../auth/auth.interfaces';
import { FREE_PLAN } from './planProvider.constants';
import { Plan, PlanProvider } from './planProvider.types';

/**
 * MVP plan provider — returns a hard-coded Free plan for every account.
 *
 * Replace with `BillingServicePlanProvider` when billing-service is ready:
 *   1. Implement `BillingServicePlanProvider extends PlanProvider`
 *      using a generated billing proto client.
 *   2. In {@link PlanProviderModule}, change the binding:
 *        { provide: PlanProvider, useClass: BillingServicePlanProvider }
 *
 * No changes required in callers (`createOrganization` handler).
 */
@Injectable()
export class MockPlanProvider extends PlanProvider {
  async getCurrentPlan(_account: auth.Account): Promise<Plan> {
    return FREE_PLAN;
  }
}
