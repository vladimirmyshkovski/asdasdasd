import {
  GetPublicationByIdReturns,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanReturns,
} from '../../../edgeql/queries';

import { IsArray, IsString, IsUUID, IsNumber } from 'class-validator';
import {
  GetPublicationByIdErrorResponse,
  GetPublicationByIdErrorResponse_ErrorCode,
  GetPublicationByIdResponse,
  GetPublicationByIdSuccessResponse,
  GetPublicationsByPlanIdRequest,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdArgs
{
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
  @IsUUID()
  id: string;

  @IsString()
  content: string;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];
}

export class GetPublicationByIdOutputDto
  implements NonNullable<GetPublicationByIdReturns>
{
  @IsUUID()
  id: string;

  plan: { id: string };

  @IsUUID()
  postId: string;

  @IsUUID()
  channelId: string;

  // @IsString()
  content: { id: string };

  @IsString()
  text: string;

  @IsArray()
  tags: string[];

  startDate: string;

  endDate: string;

  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdSuccessResponseDto
  implements GetPublicationByIdSuccessResponse
{
  // @IsString()
  @IsUUID()
  id: string;
  text: string;
  postId: string;
  plan: { id: string };
  content: { id: string };
  startDate: string;
  endDate: string;
  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdErrorResponseDto
  implements GetPublicationByIdErrorResponse
{
  // @IsNumber()
  code: GetPublicationByIdErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class GetPublicationByIdResponseDto
  implements GetPublicationByIdResponse
{
  success?: GetPublicationByIdSuccessResponseDto;
  error?: GetPublicationByIdErrorResponseDto;
}
