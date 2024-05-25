import {
  GetPublicationsByPlanIdArgs,
  GetPublicationsByPlanIdReturns,
} from '../../../edgeql/queries';

import { IsArray, IsString, IsUUID, IsNumber } from 'class-validator';
import {
  GetPublicationsByPlanIdErrorResponse,
  GetPublicationsByPlanIdErrorResponse_ErrorCode,
  GetPublicationsByPlanIdRequest,
  GetPublicationsByPlanIdResponse,
} from '../publication.pb';
import { uuid } from '@apps/backend/cms-service/edgeql/modules/std';

export class GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdArgs
{
  planId: string;
  offset?: number | null | undefined;
  limit?: number | null | undefined;
  @IsUUID()
  plan: string;
}

export class GetPublicationsByPlanIdRequestDto
  extends GetPublicationsByPlanIdInputDto
  implements GetPublicationsByPlanIdRequest
{
  @IsUUID()
  id: string;
}

export class GetPublicationsByPlanIdOutputDto
  implements NonNullable<GetPublicationsByPlanIdReturns[number]>
{
  // @IsUUID()

  id: string;

  plan: { id: string };

  post: { id: string };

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

export class GetPublicationsByPlanIdSuccessResponseDto {
  publications: {
    id: string;
    text: string;
    post: { id: string };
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

export class GetPublicationsByPlanIdResponseDto
  implements GetPublicationsByPlanIdResponse
{
  success?: GetPublicationsByPlanIdSuccessResponseDto;
  error?: GetPublicationsByPlanIdErrorResponseDto;
}
