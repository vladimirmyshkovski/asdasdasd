import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  GetPlanByIdSuccessResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class GetPlansByChannelIdRequestDto implements GetPlansByChannelIdRequest {
  @IsUUID()
  channelId: string;
}

export class GetPlansByChannelIdSuccessResponseDto implements GetPlansByChannelIdSuccessResponse {
  plans: GetPlanByIdSuccessResponse[];
}

export class GetPlansByChannelIdErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.PLAN_DOES_NOT_EXIST,
  })
  code: CmsServiceErrorCode;
  message: string;
}

export class GetPlansByChannelIdResponseDto {
  success?: GetPlansByChannelIdSuccessResponseDto;
  error?: GetPlansByChannelIdErrorResponseDto;
}
