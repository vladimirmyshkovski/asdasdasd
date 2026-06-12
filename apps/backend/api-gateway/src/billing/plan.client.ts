import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  BILLING_PLAN_SERVICE_NAME,
  type BillingPlanServiceController,
} from './proto-exports';
import { parseGRPCResponse } from '../common/helpers';

@Injectable()
export class PlanGrpcService implements OnModuleInit {
  private planGrpcService: BillingPlanServiceController;

  constructor(
    @Inject(BILLING_PLAN_SERVICE_NAME)
    private planGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.planGrpcService =
      this.planGrpcClient.getService<BillingPlanServiceController>(
        BILLING_PLAN_SERVICE_NAME,
      );
  }

  async activatePlan(args: { organizationId: string; planId: string }) {
    return parseGRPCResponse(this.planGrpcService.activatePlan(args));
  }
}
