import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import {
  PlanServiceErrorCode,
  UpdatePlanByIdErrorResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  UpdatePlanByIdSuccessResponse,
} from '@proto/cms/plan.pb';

export class UpdatePlanByIdRequestDto implements UpdatePlanByIdRequest {
  @ApiProperty({
    description: 'Plan ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Channel ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: true,
  })
  @IsUUID()
  channelId: string;

  @ApiProperty({
    description: 'Plan name',
    example: 'Q3 marketing push',
    type: String,
    required: true,
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Plan start date (ISO 8601)',
    example: '2026-07-05T10:00:00.000Z',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({
    description: 'Plan end date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  endDate?: string;
}

export class UpdatePlanByIdSuccessResponseDto implements UpdatePlanByIdSuccessResponse {
  @IsUUID()
  id: string;
}

export class UpdatePlanByIdErrorResponseDto implements UpdatePlanByIdErrorResponse {
  code: PlanServiceErrorCode;

  @IsString()
  message: string;
}

export class UpdatePlanByIdResponseDto implements UpdatePlanByIdResponse {
  success?: UpdatePlanByIdSuccessResponseDto;
  error?: UpdatePlanByIdErrorResponseDto;
}
