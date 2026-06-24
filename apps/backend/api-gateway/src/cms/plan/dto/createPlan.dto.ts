import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import {
  CreatePlanErrorResponse,
  CreatePlanRequest,
  CreatePlanResponse,
  CreatePlanSuccessResponse,
  PlanServiceErrorCode,
} from '@proto/cms/plan.pb';

export class CreatePlanRequestDto implements CreatePlanRequest {
  @IsUUID()
  channelId: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}
export class CreatePlanSuccessResponseDto implements CreatePlanSuccessResponse {
  @IsUUID()
  id: string;
}

export class CreatePlanErrorResponseDto implements CreatePlanErrorResponse {
  code: PlanServiceErrorCode;
  message: string;
}

export class CreatePlanResponseDto implements CreatePlanResponse {
  success?: CreatePlanSuccessResponseDto;
  error?: CreatePlanErrorResponseDto;
}
