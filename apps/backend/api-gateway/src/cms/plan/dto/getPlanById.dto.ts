import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsUUID } from 'class-validator';
import {
  GetPlanByIdRequest,
  GetPlanByIdSuccessResponse,
} from '@proto/cms/plan.pb';
import { CmsServiceErrorCode } from '../../cms-error.codes';

export class GetPlanByIdRequestDto implements GetPlanByIdRequest {
  @IsUUID()
  id: string;
}

export class GetPlanByIdSuccessResponseDto implements GetPlanByIdSuccessResponse {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  name: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  @IsString()
  createdDate: string;

  @IsString()
  updatedDate: string;

  @IsInt()
  totalPublicationsCount: number;

  @IsInt()
  archivedPublicationsCount: number;

  @IsInt()
  createdPublicationsCount: number;

  @IsInt()
  plannedPublicationsCount: number;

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
