import {
  BadGatewayException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';
import {
  PlanServiceController,
  PLAN_SERVICE_NAME,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';
import {
  CreatePlanRequestDto,
  CreatePlanResponseDto,
  GetPlanByIdRequestDto,
  GetPlanByIdResponseDto,
  GetPlansByChannelIdRequestDto,
  GetPlansByChannelIdResponseDto,
} from './dto';

@Injectable()
export class PlanService implements OnModuleInit {
  private planGrpcService: PlanServiceController;
  constructor(
    @Inject(PLAN_SERVICE_NAME) private planServiceGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.planGrpcService =
      this.planServiceGrpcClient.getService<PlanServiceController>(
        PLAN_SERVICE_NAME,
      );
  }

  async getPlanById(
    request: GetPlanByIdRequestDto,
  ): Promise<GetPlanByIdResponseDto> {
    const response = await this.planGrpcService.getPlanById(request);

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

  async createPlan(
    request: CreatePlanRequestDto,
  ): Promise<CreatePlanResponseDto> {
    const response = await this.planGrpcService.createPlan(request);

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

  async getPlansByChannelId(
    request: GetPlansByChannelIdRequestDto,
  ): Promise<GetPlansByChannelIdResponseDto> {
    const response = await this.planGrpcService.getPlansByChannelId(request);

    if (response instanceof Observable) {
      const { success, error } = await firstValueFrom(response);
      console.log('success', success);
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

  async updatePlanById(
    request: UpdatePlanByIdRequest,
  ): Promise<UpdatePlanByIdResponse> {
    const response = await this.planGrpcService.updatePlanById(request);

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

  async deletePlanById(
    request: DeletePlanByIdRequest,
  ): Promise<DeletePlanByIdResponse> {
    const response = await this.planGrpcService.deletePlanById(request);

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
