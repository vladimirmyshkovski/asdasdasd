import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable, firstValueFrom } from 'rxjs';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  PLAN_SERVICE_NAME,
  PlanServiceController
} from './plan.pb';

@Injectable()
export class PlanService implements OnModuleInit {
  private planGRPCService: PlanServiceController;
  constructor(@Inject(PLAN_SERVICE_NAME) private authClient: ClientGrpc) {}

  onModuleInit() {
    this.planGRPCService = this.authClient.getService<PlanServiceController>(PLAN_SERVICE_NAME);
  }

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const response = await this.planGRPCService.createPlan(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    return response;
  }
}
