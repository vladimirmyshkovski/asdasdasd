import { Injectable, Logger } from '@nestjs/common';
import { status } from '@grpc/grpc-js';
import { RpcException } from '@nestjs/microservices';
import { PlanDatabaseProvider } from './providers/db.provider';
import { WalletDatabaseProvider } from '../wallet/providers/db.provider';

const PERIOD_DAYS: Record<string, number> = {
  Monthly: 30,
  Yearly: 365,
};

/**
 * PlanService — business logic for plan operations: ActivatePlan.
 * Activates a plan and grants resources to the organization's wallet.
 *
 * §12 architectural bug fix: previously hardcoded '1000 CmsPosts' + '+30
 * days' regardless of plan content. Now reads `plan.features` and
 * `plan.period` from the BillingPlan entity.
 */
@Injectable()
export class PlanService {
  private readonly logger = new Logger(PlanService.name);

  constructor(
    private readonly db: PlanDatabaseProvider,
    private readonly walletDb: WalletDatabaseProvider,
  ) {}

  async activatePlan(
    organizationId: string,
    planId: string,
  ): Promise<{
    subscriptionId: string;
    granted: Array<{
      resourceType: string;
      volume: number;
      expiresAtUnix: number;
    }>;
  }> {
    this.logger.log(`activatePlan: org=${organizationId} plan=${planId}`);

    const plan = await this.db.getBillingPlanById(planId);
    if (!plan) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: 'Plan not found',
      });
    }

    const periodDays = PERIOD_DAYS[plan.period] ?? 30;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + periodDays);

    const wallet =
      await this.walletDb.getWalletByOrganizationId(organizationId);
    if (wallet) {
      await this.walletDb.updateWalletPlan(wallet.id, planId, expiresAt);
    }

    return {
      subscriptionId: planId,
      granted: (
        (plan.features ?? []) as Array<{
          resourceType: string;
          limitMonthly: number;
        }>
      ).map((feature) => ({
        resourceType: feature.resourceType,
        volume: feature.limitMonthly,
        expiresAtUnix: Math.floor(expiresAt.getTime() / 1000),
      })),
    };
  }
}
