import { Controller, LoggerService } from '@nestjs/common';
import {
  PaymentPlanServiceControllerMethods,
  PaymentPlanServiceController,
  GetPaymentPlanByIdRequest,
  GetPaymentPlanByIdResponse,
  CreatePaymentPlanRequest,
  CreatePaymentPlanResponse,
  PaymentPlanServiceErrorCode,
  GetPaymentPlansRequest,
  GetPaymentPlansResponse,
} from '@kvads/proto/dist/target/payment/plan/plan.pb';
import { logger } from './plan.logger';
import { PaymentPlanService } from './plan.service';
import { Duration } from 'edgedb';

@Controller()
@PaymentPlanServiceControllerMethods()
export class PaymentPlanController implements PaymentPlanServiceController {
  private readonly logger: LoggerService = logger;
  constructor(private readonly planService: PaymentPlanService) {}

  async createPaymentPlan(
    request: CreatePaymentPlanRequest,
  ): Promise<CreatePaymentPlanResponse> {
    const success = await this.planService.createPaymentPlan({
      ...request,
      duration: new Duration(parseInt(request.period)),
      amountId: '',
    });
    return { success };
  }

  async getPaymentPlanById(
    request: GetPaymentPlanByIdRequest,
  ): Promise<GetPaymentPlanByIdResponse> {
    const success = await this.planService.getPaymentPlanById(request);
    if (success) {
      return { success };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentPlanServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getPaymentPlans(
    request: GetPaymentPlansRequest,
  ): Promise<GetPaymentPlansResponse> {
    const plans = await this.planService.getPaymentPlans(request);
    if (plans) {
      return { success: { plans } };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentPlanServiceErrorCode.UNRECOGNIZED,
      },
    };
  }
}
