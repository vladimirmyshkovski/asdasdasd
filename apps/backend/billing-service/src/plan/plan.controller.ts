import { Controller, Logger } from '@nestjs/common';
import {
  BillingPlanServiceController,
  BillingPlanServiceControllerMethods,
  type ActivationRequest,
  type ActivationResponse,
} from '@kvads/proto/src/target/billing/plan.pb';
import { PlanService } from './plan.service';

/**
 * PlanController — implements PlanServiceController from generated proto.
 * Uses auth-service pattern: implements + @PlanServiceControllerMethods() (no @GrpcMethod).
 */
@Controller()
@BillingPlanServiceControllerMethods()
export class PlanController implements BillingPlanServiceController {
  private readonly logger = new Logger(PlanController.name);

  constructor(private readonly planService: PlanService) {}

  async activatePlan(request: ActivationRequest): Promise<ActivationResponse> {
    return this.planService.activatePlan(
      request.organizationId,
      request.planId,
    );
  }
}
