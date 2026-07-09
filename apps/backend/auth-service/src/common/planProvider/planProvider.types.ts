import { auth } from '../../auth/auth.interfaces';

type Account = auth.Account;

/**
 * Subscription plan shape.
 *
 * MVP: lives only as a TypeScript type. When billing-service is ready,
 * the source of truth moves there and this type is replaced by the
 * generated billing proto types.
 */
export interface Plan {
  name: 'Free' | 'Pro' | 'Team' | string;
  /**
   * Maximum number of organizations an account may create.
   * - `1` means Free tier (one workspace per user).
   * - `null` means unlimited (Pro / Team plans).
   * - `0` is invalid and rejected at the schema layer (when billing-service
   *   introduces a real Plan type with `constraint min_value(1)`).
   */
  maxOrganizations: number | null;
}

/**
 * Provider abstraction for the current plan of an Account.
 *
 * Declared as an abstract class so NestJS can use it as an injection token
 * (TypeScript interfaces are erased at runtime and cannot serve as DI tokens).
 *
 * MVP implementation: {@link MockPlanProvider} returns a hard-coded Free plan
 * for every account. When billing-service is ready, swap the binding in
 * {@link PlanProviderModule} to a `BillingServicePlanProvider` —
 * no changes required in callers.
 */
export abstract class PlanProvider {
  abstract getCurrentPlan(account: Account): Promise<Plan>;
}
