import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';
import {
  GetPlanByIdSuccessResponse,
  GetPlansByChannelIdRequest,
  GetPlansByChannelIdSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class GetPlansByChannelIdRequestDto implements GetPlansByChannelIdRequest {
  @ApiProperty({
    description: 'Channel ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  channelId: string;
}

export class GetPlansByChannelIdSuccessResponseDto implements GetPlansByChannelIdSuccessResponse {
  @ApiProperty({
    description: 'List of plans for the channel',
    type: 'array',
    items: { $ref: '#/components/schemas/GetPlanByIdSuccessResponse' },
    required: true,
  })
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
