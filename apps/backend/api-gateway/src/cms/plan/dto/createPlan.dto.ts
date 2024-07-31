import { IsUUID } from 'class-validator';
import {
  CreatePlanErrorResponse,
  CreatePlanErrorResponse_ErrorCode,
  CreatePlanRequest,
  CreatePlanResponse,
  CreatePlanSuccessResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';

export class CreatePlanRequestDto implements CreatePlanRequest {
  @IsUUID()
  channelId: string;

  @IsUUID()
  name: string;
}
export class CreatePlanSuccessResponseDto implements CreatePlanSuccessResponse {
  @IsUUID()
  id: string;
}

export class CreatePlanErrorResponseDto implements CreatePlanErrorResponse {
  code: CreatePlanErrorResponse_ErrorCode;
  message: string;
}

export class CreatePlanResponseDto implements CreatePlanResponse {
  success?: CreatePlanSuccessResponseDto;
  error?: CreatePlanErrorResponseDto;
}
