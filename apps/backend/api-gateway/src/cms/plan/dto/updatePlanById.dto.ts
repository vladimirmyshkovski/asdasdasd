import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
import { UpdatePlanByIdSuccessResponse } from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class UpdatePlanByIdRequestDto {
  @ApiProperty({
    description: 'Plan ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({
    description: 'Channel ID (UUID4)',
    example: '487cba72-7e5a-11ed-846e-032c05ae1619',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsUUID()
  channelId?: string;

  @ApiProperty({
    description: 'Plan name',
    example: 'Q3 marketing push',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Plan start date (ISO 8601)',
    example: '2026-07-05T10:00:00.000Z',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: 'Plan end date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    format: 'string',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class UpdatePlanByIdSuccessResponseDto implements UpdatePlanByIdSuccessResponse {
  @IsUUID()
  id: string;
}

export class UpdatePlanByIdErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.PLAN_DOES_NOT_EXIST,
  })
  code: CmsServiceErrorCode;

  @IsString()
  message: string;
}

export class UpdatePlanByIdResponseDto {
  success?: UpdatePlanByIdSuccessResponseDto;
  error?: UpdatePlanByIdErrorResponseDto;
}
