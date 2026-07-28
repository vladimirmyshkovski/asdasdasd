import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  RestorePlanByIdRequest,
  RestorePlanByIdSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class RestorePlanByIdRequestDto implements RestorePlanByIdRequest {
  @ApiProperty({
    description: 'Plan ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;
}

export class RestorePlanByIdSuccessResponseDto implements RestorePlanByIdSuccessResponse {
  @IsUUID()
  id: string;
}

export class RestorePlanByIdErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.PLAN_DOES_NOT_EXIST,
  })
  code: CmsServiceErrorCode;

  @IsString()
  message: string;
}

export class RestorePlanByIdResponseDto {
  success?: RestorePlanByIdSuccessResponseDto;
  error?: RestorePlanByIdErrorResponseDto;
}
