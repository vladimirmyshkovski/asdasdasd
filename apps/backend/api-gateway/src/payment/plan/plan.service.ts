import { Inject, LoggerService, OnModuleInit } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { logger } from './plan.logger';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreatePaymentPlanRequest,
  CreatePaymentPlanResponse,
  GetPaymentPlanByIdRequest,
  GetPaymentPlanByIdResponse,
  PAYMENT_PLAN_SERVICE_NAME,
  PaymentPlanServiceController,
} from '@kvads/proto/dist/target/payment/plan/plan.pb';
import { Observable, firstValueFrom } from 'rxjs';
import { ClassLoggerDecorator as Logger } from '@kvads/common-module';

@Logger()
@Injectable()
export class PaymentPlanService implements OnModuleInit {
  private readonly logger: LoggerService = logger;
  private paymentPlanGrpcService: PaymentPlanServiceController;
  constructor(
    @Inject(PAYMENT_PLAN_SERVICE_NAME)
    private paymentPlanGrpcClient: ClientGrpc,
  ) {}
  onModuleInit() {
    this.paymentPlanGrpcService =
      this.paymentPlanGrpcClient.getService<PaymentPlanServiceController>(
        PAYMENT_PLAN_SERVICE_NAME,
      );
  }

  async createPaymentPlan(
    args: CreatePaymentPlanRequest,
  ): Promise<CreatePaymentPlanResponse> {
    const response = this.paymentPlanGrpcService.createPaymentPlan(args);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      }
    }
    throw new Error();
  }

  async getPaymentPlanById(
    args: GetPaymentPlanByIdRequest,
  ): Promise<GetPaymentPlanByIdResponse> {
    const response = await this.paymentPlanGrpcService.getPaymentPlanById(args);
    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      }
    }
    throw new Error();
  }
}
