import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';
import {
  GetPlanByIdSuccessResponse,
  GetPlansErrorResponse,
  GetPlansRequest,
  GetPlansResponse,
  GetPlansSuccessResponse,
  PlanServiceErrorCode,
} from '@proto/cms/plan.pb';

export class GetPlansRequestDto implements GetPlansRequest {
  @ApiProperty({
    description: 'Pagination offset (default 0)',
    example: 0,
    format: 'int64',
    type: Number,
    required: false,
  })
  @IsOptional()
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
  @IsNumber()
  limit?: number;
}

export class GetPlansSuccessResponseDto implements GetPlansSuccessResponse {
  plans: GetPlanByIdSuccessResponse[];
}

export class GetPlansErrorResponseDto implements GetPlansErrorResponse {
  code: PlanServiceErrorCode;
  message: string;
}

export class GetPlansResponseDto implements GetPlansResponse {
  success?: GetPlansSuccessResponseDto;
  error?: GetPlansErrorResponseDto;
}
