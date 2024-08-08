import { IsString, IsUUID } from 'class-validator';
import {
  GetPlansByChannelIdErrorResponse,
  GetPlansByChannelIdErrorResponse_ErrorCode,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/plan.pb';
import {} from '@kvads/proto/dist/target/cms/cms.interfaces';

export class GetPlansByChannelIdRequestDto
  implements GetPlansByChannelIdRequest
{
  @IsUUID()
  channelId: string;
}

class Plan {
  @IsUUID()
  id: string;

  @IsUUID()
  name: string;

  @IsString()
  startDate?: string;

  @IsString()
  endDate?: string;
}

export class GetPlansByChannelIdSuccessResponseDto
  implements GetPlansByChannelIdSuccessResponse
{
  plans: Plan[];
}

export class GetPlansByChannelIdErrorResponseDto
  implements GetPlansByChannelIdErrorResponse
{
  code: GetPlansByChannelIdErrorResponse_ErrorCode;
  message: string;
}

export class GetPlansByChannelIdResponseDto
  implements GetPlansByChannelIdResponse
{
  success?: GetPlansByChannelIdSuccessResponseDto;
  error?: GetPlansByChannelIdErrorResponseDto;
}
