import { IsUUID, IsNumber, IsString, IsDate, IsArray } from 'class-validator';
import {
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '../../../edgeql/queries';
import {
  GetPublicationsByPlanIdErrorResponse,
  GetPublicationsByPlanIdErrorResponse_ErrorCode,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdArgs
{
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

export class GetPublicationsByPlanIdOutputDto
  implements NonNullable<GetPublicationsByPlanIdReturns[number]>
{
  @IsUUID()
  id: string;

  plan: { id: string };

  @IsUUID()
  postId: string;

  @IsUUID()
  channelId: string;

  content: { id: string };

  @IsString()
  text: string;

  @IsArray()
  tags: string[];

  @IsDate()
  startDate: string;

  @IsDate()
  endDate: string;

  @IsString()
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
  @IsNumber()
  code: GetPublicationsByPlanIdErrorResponse_ErrorCode;

  @IsString()
  message: string;
}

export class GetPublicationsByPlanIdResponseDto
  implements GetPublicationsByPlanIdResponse
{
  success?: GetPublicationsByPlanIdSuccessResponseDto;
  error?: GetPublicationsByPlanIdErrorResponseDto;
}
