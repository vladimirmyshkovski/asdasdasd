import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import {
  PlanServiceErrorCode,
  UpdatePlanByIdErrorResponse,
  UpdatePlanByIdRequest,
  UpdatePlanByIdResponse,
  UpdatePlanByIdSuccessResponse,
} from '@proto/cms/plan.pb';

export class UpdatePlanByIdRequestDto implements UpdatePlanByIdRequest {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}

export class UpdatePlanByIdSuccessResponseDto implements UpdatePlanByIdSuccessResponse {
  @IsUUID()
  id: string;

  @IsUUID()
  channelId: string;

  @IsString()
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

export class UpdatePlanByIdErrorResponseDto implements UpdatePlanByIdErrorResponse {
  code: PlanServiceErrorCode;
  message: string;
}

export class UpdatePlanByIdResponseDto implements UpdatePlanByIdResponse {
  success?: UpdatePlanByIdSuccessResponseDto;
  error?: UpdatePlanByIdErrorResponseDto;
}
