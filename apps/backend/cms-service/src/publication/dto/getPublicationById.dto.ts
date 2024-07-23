import {
  GetPublicationByIdArgs,
  GetPublicationByIdReturns,
} from '../../../edgeql/queries';

import { IsArray, IsString, IsUUID, IsNumber } from 'class-validator';
import {
  GetPublicationByIdErrorResponse,
  GetPublicationByIdErrorResponse_ErrorCode,
  GetPublicationByIdRequest,
  GetPublicationByIdResponse,
  GetPublicationByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication.pb';

export class GetPublicationByIdInputDto implements GetPublicationByIdArgs {
  // @IsUUID()
  id: string;
}

export class GetPublicationByIdRequestDto
  extends GetPublicationByIdInputDto
  implements GetPublicationByIdRequest
{
  // @IsString()
  content: string;

  // @IsString()
  text: string;

  // @IsArray()
  tags: string[];
}

export class GetPublicationByIdOutputDto
  implements NonNullable<GetPublicationByIdReturns>
{
  // @IsUUID()

  id: string;

  plan: { id: string };

  postId: string | null;

  // @IsString()
  content: { id: string } | null;

  // @IsString()
  text: string;

  // @IsArray()
  tags: string[];

  startDate: string;

  endDate: string;

  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdSuccessResponseDto
  implements GetPublicationByIdSuccessResponse
{
  // @IsString()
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
