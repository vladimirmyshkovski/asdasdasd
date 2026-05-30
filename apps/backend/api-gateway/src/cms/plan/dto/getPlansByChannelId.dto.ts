import { IsUUID } from 'class-validator';
import {
  GetPlanByIdSuccessResponse,
  GetPlansByChannelIdErrorResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdResponse,
  GetPlansByChannelIdSuccessResponse,
  PlanServiceErrorCode,
} from '@proto/cms/plan.pb';
import {} from '@proto/cms/cms.interfaces';

export class GetPlansByChannelIdRequestDto
  implements GetPlansByChannelIdRequest
{
  @IsUUID()
  channelId: string;
}

export class GetPlansByChannelIdSuccessResponseDto
  implements GetPlansByChannelIdSuccessResponse
{
  plans: GetPlanByIdSuccessResponse[];
}

export class GetPlansByChannelIdErrorResponseDto
  implements GetPlansByChannelIdErrorResponse
{
  code: PlanServiceErrorCode;
  message: string;
}

export class GetPlansByChannelIdResponseDto
  implements GetPlansByChannelIdResponse
{
  success?: GetPlansByChannelIdSuccessResponseDto;
  error?: GetPlansByChannelIdErrorResponseDto;
}
