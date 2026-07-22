import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import {
  DeletePlanByIdRequest,
  DeletePlanByIdSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class DeletePlanByIdRequestDto implements DeletePlanByIdRequest {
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

export class DeletePlanByIdSuccessResponseDto implements DeletePlanByIdSuccessResponse {
  @IsUUID()
  id: string;
}

export class DeletePlanByIdErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.PLAN_DOES_NOT_EXIST,
  })
  code: CmsServiceErrorCode;

  @IsString()
  message: string;
}

export class DeletePlanByIdResponseDto {
  success?: DeletePlanByIdSuccessResponseDto;
  error?: DeletePlanByIdErrorResponseDto;
}
