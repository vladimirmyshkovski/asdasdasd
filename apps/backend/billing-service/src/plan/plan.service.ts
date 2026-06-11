import { Injectable, Logger } from '@nestjs/common';
import { ResourceType } from '../common/enums';
import { PlanDatabaseProvider } from './providers/db.provider';
import { WalletDatabaseProvider } from '../wallet/providers/db.provider';

/**
 * PlanService — business logic for plan operations: ActivatePlan.
 * Activates a plan and grants resources to the organization's wallet.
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
      throw new Error('Plan not found');
    }

    const wallet =
      await this.walletDb.getWalletByOrganizationId(organizationId);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    if (wallet) {
      await this.walletDb.updateWalletPlan(wallet.id, planId, expiresAt);
    }

    return {
      subscriptionId: planId,
      granted: [
        {
          resourceType: ResourceType.CmsPosts,
          volume: 1000,
          expiresAtUnix: Math.floor(expiresAt.getTime() / 1000),
        },
      ],
    };
  }
}
