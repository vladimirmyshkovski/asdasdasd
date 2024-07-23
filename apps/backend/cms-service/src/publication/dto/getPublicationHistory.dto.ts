import {
  GetPublicationsByPlanChannelArgs,
  GetPublicationsByPlanChannelReturns,
} from '../../../edgeql/queries';

import {
  GetPublicationByIdSuccessResponse,
  GetPublicationsByPlanChannelErrorResponse,
  GetPublicationsByPlanChannelErrorResponse_ErrorCode,
  GetPublicationsByPlanChannelRequest,
  GetPublicationsByPlanChannelResponse,
  GetPublicationsByPlanChannelSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication.pb';

export class GetPublicationsByPlanChannelInputDto
  implements GetPublicationsByPlanChannelArgs
{
  //@IsUUID()
  channel: string;

  //@IsNumber()
  offset?: number | undefined;

  //@IsNumber()
  limit?: number | undefined;
}

export class GetPublicationsByPlanChannelOutputDto
  implements NonNullable<GetPublicationsByPlanChannelReturns[number]>
{
  // @IsUUID()

  id: string;

  plan: { id: string };

  postId: string;

  // @IsString()
  content: { id: string };

  // @IsString()
  text: string;

  // @IsArray()
  tags: string[];

  startDate: string;

  endDate: string;

  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationsByPlanChannelRequestDto
  implements GetPublicationsByPlanChannelRequest
{
  offset: number;
  limit: number;
  channel: string;
}

export class GetPublicationsByPlanChannelSuccessResponseDto
  implements GetPublicationsByPlanChannelSuccessResponse
{
  publications: GetPublicationByIdSuccessResponse[];
}

export class GetPublicationsByPlanChannelErrorResponseDto
  implements GetPublicationsByPlanChannelErrorResponse
{
  // @IsNumber()
  code: GetPublicationsByPlanChannelErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class GetPublicationsByPlanChannelResponseDto
  implements GetPublicationsByPlanChannelResponse
{
  success?: GetPublicationsByPlanChannelSuccessResponseDto;
  error?: GetPublicationsByPlanChannelErrorResponseDto;
}
