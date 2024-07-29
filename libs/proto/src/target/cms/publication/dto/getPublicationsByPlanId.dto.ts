import { IsUUID, IsNumber, IsString } from 'class-validator';
import {
  GetPublicationsByPlanIdErrorResponse,
  GetPublicationsByPlanIdErrorResponse_ErrorCode,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse
} from '../publication.pb';

export class GetPublicationsByPlanIdInputDto {
  @IsUUID()
  planId: string;

  @IsNumber()
  offset: number | undefined;

  @IsNumber()
  limit: number | undefined;
}

export class GetPublicationsByPlanIdRequestDto
  extends GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdRequest
{
  @IsUUID()
  id: string;

  @IsNumber()
  offset: number | undefined;

  @IsNumber()
  limit: number | undefined;
}

export class GetPublicationsByPlanIdOutputDto {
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

export class GetPublicationsByPlanIdSuccessResponseDto {
  publications: {
    id: string;
    text: string;
    postId: string;
    plan: { id: string };
    content: { id: string };
    startDate: string;
    endDate: string;
    status: 'Archived' | 'Created' | 'Planed' | 'Published';
  }[];
}

export class GetPublicationsByPlanIdErrorResponseDto
  implements GetPublicationsByPlanIdErrorResponse
{
  // @IsNumber()
  code: GetPublicationsByPlanIdErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class GetPublicationsByPlanIdResponseDto implements GetPublicationsByPlanIdResponse {
  success?: GetPublicationsByPlanIdSuccessResponseDto;
  error?: GetPublicationsByPlanIdErrorResponseDto;
}
