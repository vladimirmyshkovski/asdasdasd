import { IsUUID, IsNumber, IsString, IsDate, IsArray } from 'class-validator';
import {
  GetPublicationsByPlanChannelIdArgs,
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanChannelIdReturns,
} from '../../../edgeql/queries';
import {
  GetPublicationsByPlanChannelIdErrorResponse,
  GetPublicationsByPlanChannelIdErrorResponse_ErrorCode,
  GetPublicationsByPlanChannelIdRequest,
  GetPublicationsByPlanChannelIdResponse,
  GetPublicationsByPlanIdErrorResponse,
  GetPublicationsByPlanIdErrorResponse_ErrorCode,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import {
  GetPublicationsByPlanChannelIdErrorResponseDto,
  GetPublicationsByPlanChannelIdSuccessResponseDto,
} from './getPublicationHistory.dto';

export class GetPublicationsByPlanChannelIdInputDto
  implements GetPublicationsByPlanChannelIdArgs
{
  @IsUUID()
  channelId: string;

  @IsNumber()
  offset: number | undefined;

  @IsNumber()
  limit: number | undefined;
}

export class GetPublicationsByPlanChannelIdRequestDto
  extends GetPublicationsByPlanChannelIdInputDto
  implements GetPublicationsByPlanChannelIdRequest
{
  @IsUUID()
  id: string;

  @IsNumber()
  offset: number;

  @IsNumber()
  limit: number;
}

export class GetPublicationsByPlanChannelIdOutputDto
  implements NonNullable<GetPublicationsByPlanChannelIdReturns[number]>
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

export class GetPublicationsByPlanChannelIdResponseDto
  implements GetPublicationsByPlanChannelIdResponse
{
  success?: GetPublicationsByPlanChannelIdSuccessResponseDto;
  error?: GetPublicationsByPlanChannelIdErrorResponseDto;
}
