import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module/dist';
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
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPaymentPlan(
    args: CreatePaymentPlanArgs,
  ): Promise<CreatePaymentPlanReturns> {
    return await createPaymentPlan(this.$edgedb.client, args);
  }

  async getPaymentPlanById(
    args: GetPaymentPlanByIdArgs,
  ): Promise<GetPaymentPlanByIdReturns> {
    return await getPaymentPlanById(this.$edgedb.client, args);
  }

  async getPaymentPlans(
    args: GetPaymentPlansArgs,
  ): Promise<GetPaymentPlansReturns> {
    return await getPaymentPlans(this.$edgedb.client, args);
  }
}
