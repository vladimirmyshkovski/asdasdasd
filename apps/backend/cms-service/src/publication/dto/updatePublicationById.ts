// import { IsArray, IsString, IsUUID, IsNumber } from 'class-validator';
import {
  UpdatePublicationByIdErrorResponse,
  UpdatePublicationByIdErrorResponse_ErrorCode,
  UpdatePublicationByIdRequest,
  UpdatePublicationByIdResponse,
  UpdatePublicationByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication.pb';
import {
  UpdatePublicationByIdArgs,
  UpdatePublicationByIdReturns,
} from '../../../edgeql/queries';

export class UpdatePublicationByIdInputDto
  implements UpdatePublicationByIdArgs
{
  id: string;
  contentId: string;
  planId: string;
  postId: string;
  startAt: Date;
  endAt: Date;
  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class UpdatePublicationByIdRequestDto
  implements UpdatePublicationByIdRequest
{
  id: string;
  channelId?: string | undefined;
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
  // @IsUUID()
  id: string;
}

export class UpdatePublicationByIdSuccessResponseDto
  extends UpdatePublicationByIdOutputDto
  implements UpdatePublicationByIdSuccessResponse {}

export class UpdatePublicationByIdErrorResponseDto
  implements UpdatePublicationByIdErrorResponse
{
  // @IsNumber()
  code: UpdatePublicationByIdErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class UpdatePublicationByIdResponseDto
  implements UpdatePublicationByIdResponse
{
  success?: UpdatePublicationByIdSuccessResponseDto;
  error?: UpdatePublicationByIdErrorResponseDto;
}
