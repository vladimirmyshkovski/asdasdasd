import { BadGatewayException, Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import { PlanServiceController, PLAN_SERVICE_NAME } from './plan.pb';
import {
  CreatePlanRequestDto,
  CreatePlanResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelRequestDto,
  GetPlansByChannelResponseDto
} from './dto';

@Injectable()
export class PlanService implements OnModuleInit {
  private publicationGRPCService: PlanServiceController;
  constructor(@Inject(PLAN_SERVICE_NAME) private authClient: ClientGrpc) {}

  onModuleInit() {
    this.publicationGRPCService =
      this.authClient.getService<PlanServiceController>(PLAN_SERVICE_NAME);
  }

  async getPlanById(request: GetPlanByIdRequestDto): Promise<GetPlanByIdResponseDto> {
    const response = await this.publicationGRPCService.getPlanById(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
        return { error };
      }
      throw new BadGatewayException();
    } else {
      const { success, error } = response;
      if (success) {
        return { success };
      } else if (error) {
        return { error };
      }
      throw new BadGatewayException();
    }
  }

  async createPlan(request: CreatePlanRequestDto): Promise<CreatePlanResponseDto> {
    const response = await this.publicationGRPCService.createPlan(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
        return { error };
      }
      throw new BadGatewayException();
    } else {
      const { success, error } = response;
      if (success) {
        return { success };
      } else if (error) {
        return { error };
      }
      throw new BadGatewayException();
    }
  }

  async getPlansByChannel(
    request: GetPlansByChannelRequestDto
  ): Promise<GetPlansByChannelResponseDto> {
    const response = await this.publicationGRPCService.getPlansByChannel(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      if (success) {
        return { success };
      } else if (error) {
        return { error };
      }
      throw new BadGatewayException();
    } else {
      const { success, error } = response;
      if (success) {
        return { success };
      } else if (error) {
        return { error };
      }
      throw new BadGatewayException();
    }
  }
}
