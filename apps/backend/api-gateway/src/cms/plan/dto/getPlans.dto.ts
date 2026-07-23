import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional } from 'class-validator';
import {
  GetPlanByIdSuccessResponse,
  GetPlansRequest,
  GetPlansSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class GetPlansRequestDto implements GetPlansRequest {
  @ApiProperty({
    description: 'Pagination offset (default 0)',
    example: 0,
    format: 'int64',
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  offset?: number;

  @ApiProperty({
    description: 'Page size limit (default 50)',
    example: 50,
    format: 'int64',
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;
}

export class GetPlansSuccessResponseDto implements GetPlansSuccessResponse {
  plans: GetPlanByIdSuccessResponse[];
}

export class GetPlansErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.PLAN_DOES_NOT_EXIST,
  })
  code: CmsServiceErrorCode;
  message: string;
}

export class GetPlansResponseDto {
  success?: GetPlansSuccessResponseDto;
  error?: GetPlansErrorResponseDto;
}
