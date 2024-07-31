import { IsString, IsUUID } from 'class-validator';
import {
  GetPublicationsByPlanChannelIdArgs,
  GetPublicationsByPlanChannelIdReturns,
} from '../../../edgeql/queries';

import {
  GetPublicationByIdSuccessResponse,
  GetPublicationsByPlanChannelIdErrorResponse,
  GetPublicationsByPlanChannelIdErrorResponse_ErrorCode,
  GetPublicationsByPlanChannelIdRequest,
  GetPublicationsByPlanChannelIdResponse,
  GetPublicationsByPlanChannelIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class GetPublicationsByPlanChannelIdInputDto
  implements GetPublicationsByPlanChannelIdArgs
{
  @IsUUID()
  channelId: string;

  //@IsNumber()
  offset?: number | undefined;

  //@IsNumber()
  limit?: number | undefined;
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

export class GetPublicationsByPlanChannelIdRequestDto
  implements GetPublicationsByPlanChannelIdRequest
{
  offset: number;
  limit: number;
  channelId: string;
}

export class GetPublicationsByPlanChannelIdSuccessResponseDto
  implements GetPublicationsByPlanChannelIdSuccessResponse
{
  publications: GetPublicationByIdSuccessResponse[];
}

export class GetPublicationsByPlanChannelIdErrorResponseDto
  implements GetPublicationsByPlanChannelIdErrorResponse
{
  // @IsNumber()
  code: GetPublicationsByPlanChannelIdErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class GetPublicationsByPlanChannelIdResponseDto
  implements GetPublicationsByPlanChannelIdResponse
{
  success?: GetPublicationsByPlanChannelIdSuccessResponseDto;
  error?: GetPublicationsByPlanChannelIdErrorResponseDto;
}
