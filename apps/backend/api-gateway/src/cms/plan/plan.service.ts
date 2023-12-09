import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import {
  CreatePlanRequest,
  CreatePlanResponse,
  PlanServiceController,
  PLAN_SERVICE_NAME
} from './plan.pb';

@Injectable()
export class PlanService implements OnModuleInit {
  private publicationGRPCService: PlanServiceController;
  constructor(@Inject(PLAN_SERVICE_NAME) private authClient: ClientGrpc) {}

  onModuleInit() {
    this.publicationGRPCService =
      this.authClient.getService<PlanServiceController>(PLAN_SERVICE_NAME);
  }

  async createPlan(request: CreatePlanRequest): Promise<CreatePlanResponse> {
    const response = await this.publicationGRPCService.createPlan(request);
    if (response instanceof Observable) {
      return firstValueFrom(response);
    }
    return response;
  }
}
