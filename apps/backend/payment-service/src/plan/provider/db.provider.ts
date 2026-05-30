import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  createPaymentPlan,
  getPaymentPlanById,
  getPaymentPlans,
} from '../../../edgeql/queries';
import type {
  CreatePaymentPlanArgs,
  CreatePaymentPlanReturns,
  GetPaymentPlanByIdArgs,
  GetPaymentPlanByIdReturns,
  GetPaymentPlansArgs,
  GetPaymentPlansReturns,
} from '../../../edgeql/queries';

@Injectable()
export class PaymentPlanDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  async createPaymentPlan(
    args: CreatePaymentPlanArgs,
  ): Promise<CreatePaymentPlanReturns> {
    return await createPaymentPlan(this.$gel.client, args);
  }

  async getPaymentPlanById(
    args: GetPaymentPlanByIdArgs,
  ): Promise<GetPaymentPlanByIdReturns> {
    return await getPaymentPlanById(this.$gel.client, args);
  }

  async getPaymentPlans(
    args: GetPaymentPlansArgs,
  ): Promise<GetPaymentPlansReturns> {
    return await getPaymentPlans(this.$gel.client, args);
  }
}
