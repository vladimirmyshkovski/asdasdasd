import {
  UpdatePublicationByIdErrorResponse,
  UpdatePublicationByIdErrorResponse_ErrorCode,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  UpdatePublicationByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import {
  UpdatePublicationByIdArgs,
  UpdatePublicationByIdReturns,
} from '../../../edgeql/queries';
import { IsDate, IsNumber, IsString, IsUUID } from 'class-validator';

export class UpdatePublicationByIdInputDto
  implements UpdatePublicationByIdArgs
{
  @IsUUID()
  id: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsDate()
  startAt: Date;

  @IsDate()
  endAt: Date;

  @IsString()
  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class UpdatePublicationByIdRequestDto
  implements UpdatePublicationByIdRequest
{
  id: string;
  channelId: string;
  contentId: string;
  planId: string;
  postId: string;
  startAt: string;
  endAt: string;
  status: string;
}

export class UpdatePublicationByIdOutputDto
  implements NonNullable<UpdatePublicationByIdReturns>
{
  @IsUUID()
  id: string;
}

export class UpdatePublicationByIdSuccessResponseDto
  extends UpdatePublicationByIdOutputDto
  implements UpdatePublicationByIdSuccessResponse {}

export class UpdatePublicationByIdErrorResponseDto
  implements UpdatePublicationByIdErrorResponse
{
  @IsNumber()
  code: UpdatePublicationByIdErrorResponse_ErrorCode;

  @IsString()
  message: string;
}

export class UpdatePublicationByIdResponseDto
  implements UpdatePublicationByIdResponse
{
  success?: UpdatePublicationByIdSuccessResponseDto;
  error?: UpdatePublicationByIdErrorResponseDto;
}
