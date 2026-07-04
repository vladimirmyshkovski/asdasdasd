import { IsUUID } from 'class-validator';
import {
  DeletePlanByIdErrorResponse,
  DeletePlanByIdRequest,
  DeletePlanByIdResponse,
  DeletePlanByIdSuccessResponse,
  PlanServiceErrorCode,
} from '@proto/cms/plan.pb';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
  @IsUUID()
  id: string;
}

export class DeletePlanByIdSuccessResponseDto implements DeletePlanByIdSuccessResponse {
  @IsUUID()
  id: string;
}

export class DeletePlanByIdErrorResponseDto implements DeletePlanByIdErrorResponse {
  code: PlanServiceErrorCode;
  message: string;
}

export class DeletePlanByIdResponseDto implements DeletePlanByIdResponse {
  success?: DeletePlanByIdSuccessResponseDto;
  error?: DeletePlanByIdErrorResponseDto;
}
