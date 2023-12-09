/*
import {
  GetPublicationsByContentErrorCode,
  GetPublicationsByContentErrorResponse,
  GetPublicationsByContentRequest,
  GetPublicationsByContentResponse,
  GetPublicationsByContentSuccessResponse,
} from '../publication.pb';

import { getPublicationsByContent } from 'edgeql/queries';
import { PublicationDto } from './publication';

export type GetPublicationsByContentParamsType = Parameters<
  typeof getPublicationsByContent
>[1];
export type GetPublicationsByContentReturnType = Awaited<
  ReturnType<typeof getPublicationsByContent>
>;

export class GetPublicationsByContentInputDto
  implements GetPublicationsByContentParamsType
{
  content: string;
}

export class GetPublicationsByContentOutputDto extends PublicationDto {}

export class GetPublicationsByContentRequestDto
  extends GetPublicationsByContentInputDto
  implements GetPublicationsByContentRequest {}

export class GetPublicationsByContentSuccessResponseDto
  implements GetPublicationsByContentSuccessResponse
{
  publications: GetPublicationsByContentOutputDto[];
}

export class GetPublicationsByContentErrorResponseDto
  implements GetPublicationsByContentErrorResponse
{
  code: GetPublicationsByContentErrorCode;
  message: string;
}

export class GetPublicationsByContentResponseDto
  implements GetPublicationsByContentResponse
{
  success?: GetPublicationsByContentSuccessResponseDto;
  error?: GetPublicationsByContentErrorResponseDto;
}
*/
