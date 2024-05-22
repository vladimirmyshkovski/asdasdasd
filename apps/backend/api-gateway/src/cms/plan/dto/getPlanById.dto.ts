import { IsUUID } from 'class-validator';
import {
  GetPlanByIdErrorResponse,
  GetPlanByIdErrorResponse_ErrorCode,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlanByIdSuccessResponse
} from '../plan.pb';

export class GetPlanByIdRequestDto implements GetPlanByIdRequest {
  @IsUUID()
  id: string;
}

export class GetPlanByIdSuccessResponseDto implements GetPlanByIdSuccessResponse {
  @IsUUID()
  channel: string;

  @IsUUID()
  name: string;
}

export class GetPlanByIdErrorResponseDto implements GetPlanByIdErrorResponse {
  code: GetPlanByIdErrorResponse_ErrorCode;
  message: string;
}

export class GetPlanByIdResponseDto implements GetPlanByIdResponse {
  success?: GetPlanByIdSuccessResponseDto;
  error?: GetPlanByIdErrorResponseDto;
}
