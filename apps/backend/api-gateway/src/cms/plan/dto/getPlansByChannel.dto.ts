import { IsUUID } from 'class-validator';
import {
  GetPlansByChannelErrorResponse,
  GetPlansByChannelErrorResponse_ErrorCode,
  GetPlansByChannelRequest,
  GetPlansByChannelResponse,
  GetPlansByChannelSuccessResponse,
} from '../plan.pb';

export class GetPlansByChannelRequestDto implements GetPlansByChannelRequest {
  @IsUUID()
  channel: string;
}

class Plan {
  @IsUUID()
  id: string;

  @IsUUID()
  channel: string;

  @IsUUID()
  name: string;
}

export class GetPlansByChannelSuccessResponseDto
  implements GetPlansByChannelSuccessResponse
{
  plans: Plan[];
}

export class GetPlansByChannelErrorResponseDto
  implements GetPlansByChannelErrorResponse
{
  code: GetPlansByChannelErrorResponse_ErrorCode;
  message: string;
}

export class GetPlansByChannelResponseDto implements GetPlansByChannelResponse {
  success?: GetPlansByChannelSuccessResponseDto;
  error?: GetPlansByChannelErrorResponseDto;
}
