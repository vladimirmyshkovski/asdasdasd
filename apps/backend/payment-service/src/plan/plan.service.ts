import { LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './plan.logger';
import { PaymentPlanDatabaseProvider } from './provider';
import type {
  CreatePaymentPlanArgs,
  CreatePaymentPlanReturns,
  GetPaymentPlanByIdArgs,
  GetPaymentPlanByIdReturns,
  GetPaymentPlansArgs,
  GetPaymentPlansReturns,
} from '../../edgeql/queries';

@Injectable()
export class PaymentPlanService {
  private readonly logger: LoggerService = logger;
  constructor(private readonly database: PaymentPlanDatabaseProvider) {}

  async createPaymentPlan(
    request: CreatePaymentPlanArgs,
  ): Promise<CreatePaymentPlanReturns> {
    return this.database.createPaymentPlan(request);
  }

  async getPaymentPlanById(
    request: GetPaymentPlanByIdArgs,
  ): Promise<GetPaymentPlanByIdReturns> {
    return this.database.getPaymentPlanById(request);
  }

  async getPaymentPlans(
    request: GetPaymentPlansArgs,
  ): Promise<GetPaymentPlansReturns> {
    return this.database.getPaymentPlans(request);
  }
}
