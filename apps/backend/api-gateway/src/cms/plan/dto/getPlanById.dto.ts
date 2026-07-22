import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsUUID } from 'class-validator';
import {
  GetPlanByIdRequest,
  GetPlanByIdSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class GetPlanByIdRequestDto implements GetPlanByIdRequest {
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

export class GetPlanByIdSuccessResponseDto implements GetPlanByIdSuccessResponse {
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
  @IsUUID()
  name: string;

  @ApiProperty({
    description: 'Plan start date (ISO 8601)',
    example: '2026-07-05T10:00:00.000Z',
    type: String,
    required: false,
  })
  @IsString()
  startDate: string;

  @ApiProperty({
    description: 'Plan end date (ISO 8601)',
    example: '2026-07-12T10:00:00.000Z',
    type: String,
    required: false,
  })
  @IsString()
  endDate: string;

  @ApiProperty({
    description: 'Plan created date (ISO 8601)',
    example: '2026-07-01T08:30:00.000Z',
    type: String,
    required: true,
  })
  @IsString()
  createdDate: string;

  @ApiProperty({
    description: 'Plan last-updated date (ISO 8601)',
    example: '2026-07-02T12:15:00.000Z',
    type: String,
    required: true,
  })
  @IsString()
  updatedDate: string;

  @ApiProperty({
    description: 'Total number of publications in the plan',
    example: 12,
    type: Number,
    required: true,
  })
  @IsInt()
  totalPublicationsCount: number;

  @ApiProperty({
    description: 'Number of archived (soft-deleted) publications',
    example: 1,
    type: Number,
    required: true,
  })
  @IsInt()
  archivedPublicationsCount: number;

  @ApiProperty({
    description: 'Number of created (draft) publications',
    example: 2,
    type: Number,
    required: true,
  })
  @IsInt()
  createdPublicationsCount: number;

  @ApiProperty({
    description: 'Number of scheduled (not yet published) publications',
    example: 5,
    type: Number,
    required: true,
  })
  @IsInt()
  plannedPublicationsCount: number;

  @ApiProperty({
    description: 'Number of successfully published publications',
    example: 4,
    type: Number,
    required: true,
  })
  @IsInt()
  publishedPublicationsCount: number;
}

export class GetPlanByIdErrorResponseDto {
  @ApiProperty({
    description: 'CMS service error code (string identifier)',
    enum: CmsServiceErrorCode,
    example: CmsServiceErrorCode.PLAN_DOES_NOT_EXIST,
  })
  code: CmsServiceErrorCode;
  message: string;
}

export class GetPlanByIdResponseDto {
  success?: GetPlanByIdSuccessResponseDto;
  error?: GetPlanByIdErrorResponseDto;
}
