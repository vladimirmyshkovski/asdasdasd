import { IsArray, IsString, IsUUID, IsNumber } from 'class-validator';
import {
  GetPublicationByIdErrorResponse,
  GetPublicationByIdErrorResponse_ErrorCode,
  GetPublicationByIdResponse,
  GetPublicationByIdSuccessResponse,
  GetPublicationsByPlanIdRequest
} from '../publication.pb';

export class GetPublicationsByPlanIdInputDto {
  @IsUUID()
  planId: string;

  @IsNumber()
  offset?: number | undefined;

  @IsNumber()
  limit?: number | undefined;
}

export class GetPublicationsByPlanIdRequestDto
  extends GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdRequest
{
  id: string;
  // @IsString()
  content: string;

  // @IsString()
  text: string;

  // @IsArray()
  tags: string[];
}

export class GetPublicationByIdOutputDto {
  @IsUUID()
  id: string;

  plan: { id: string };

  postId: string;

  // @IsString()
  content: { id: string };

  @IsString()
  text: string;

  // @IsArray()
  tags: string[];

  startDate: string;

  endDate: string;

  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdSuccessResponseDto implements GetPublicationByIdSuccessResponse {
  @IsString()
  id: string;

  text: string;
  postId: string;
  plan: { id: string };
  content: { id: string };
  startDate: string;
  endDate: string;
  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdErrorResponseDto implements GetPublicationByIdErrorResponse {
  @IsNumber()
  code: GetPublicationByIdErrorResponse_ErrorCode;

  @IsString()
  message: string;
}

export class GetPublicationByIdResponseDto implements GetPublicationByIdResponse {
  success?: GetPublicationByIdSuccessResponseDto;
  error?: GetPublicationByIdErrorResponseDto;
}
