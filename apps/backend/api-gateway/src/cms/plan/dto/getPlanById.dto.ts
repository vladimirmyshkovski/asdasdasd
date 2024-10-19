import { IsInt, IsString, IsUUID } from 'class-validator';
import {
  GetPlanByIdErrorResponse,
  GetPlanByIdRequest,
  GetPlanByIdResponse,
  GetPlanByIdSuccessResponse,
  PlanServiceErrorCode,
} from '@kvads/proto/dist/target/cms/plan.pb';

export class GetPlanByIdRequestDto implements GetPlanByIdRequest {
  @IsUUID()
  id: string;
}

export class GetPlanByIdSuccessResponseDto
  implements GetPlanByIdSuccessResponse
{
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

export class GetPlanByIdErrorResponseDto implements GetPlanByIdErrorResponse {
  code: PlanServiceErrorCode;
  message: string;
}

export class GetPlanByIdResponseDto implements GetPlanByIdResponse {
  success?: GetPlanByIdSuccessResponseDto;
  error?: GetPlanByIdErrorResponseDto;
}
