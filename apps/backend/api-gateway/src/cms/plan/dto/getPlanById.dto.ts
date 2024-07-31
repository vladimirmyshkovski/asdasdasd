import { IsUUID } from 'class-validator';
import {
  GetPlanByIdErrorResponse,
  GetPlanByIdErrorResponse_ErrorCode,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlanByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';

export class GetPlanByIdRequestDto implements GetPlanByIdRequest {
  @IsUUID()
  id: string;
}

export class GetPlanByIdSuccessResponseDto
  implements GetPlanByIdSuccessResponse
{
  @IsUUID()
  channelId: string;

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
