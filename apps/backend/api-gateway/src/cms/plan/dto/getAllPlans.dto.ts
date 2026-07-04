import { IsInt, IsOptional, Min } from 'class-validator';
import {
  GetAllPlansErrorResponse,
  GetAllPlansRequest,
  GetAllPlansResponse,
  GetAllPlansSuccessResponse,
  GetPlanByIdSuccessResponse,
  PlanServiceErrorCode,
} from '@proto/cms/plan.pb';

export class GetAllPlansRequestDto implements GetAllPlansRequest {
  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number;
}

export class GetAllPlansSuccessResponseDto implements GetAllPlansSuccessResponse {
  plans: GetPlanByIdSuccessResponse[];
}

export class GetAllPlansErrorResponseDto implements GetAllPlansErrorResponse {
  code: PlanServiceErrorCode;
  message: string;
}

export class GetAllPlansResponseDto implements GetAllPlansResponse {
  success?: GetAllPlansSuccessResponseDto;
  error?: GetAllPlansErrorResponseDto;
}
