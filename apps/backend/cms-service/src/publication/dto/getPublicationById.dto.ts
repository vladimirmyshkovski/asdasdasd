import {
  GetPublicationByIdArgs,
  GetPublicationByIdReturns,
} from '../../../edgeql/queries';
import {
  IsArray,
  IsString,
  IsUUID,
  IsNumber,
  IsOptional,
} from 'class-validator';
import {
  GetPublicationByIdErrorResponse,
  GetPublicationByIdErrorResponse_ErrorCode,
  GetPublicationByIdRequest,
  GetPublicationByIdResponse,
  GetPublicationByIdSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';

export class GetPublicationByIdInputDto implements GetPublicationByIdArgs {
  @IsUUID()
  id: string;
}

export class GetPublicationByIdRequestDto
  extends GetPublicationByIdInputDto
  implements GetPublicationByIdRequest
{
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

  @IsOptional()
  @IsUUID()
  postId: string | null;

  @IsUUID()
  channelId: string;

  // @IsString()
  content: { id: string } | null;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;

  @IsString()
  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdSuccessResponseDto
  implements GetPublicationByIdSuccessResponse
{
  @IsUUID()
  id: string;

  @IsString()
  text: string;

  @IsUUID()
  channelId: string;

  @IsUUID()
  postId: string;

  plan: { id: string };

  content: { id: string };

  startDate: string;

  endDate: string;

  @IsString()
  status: 'Archived' | 'Created' | 'Planed' | 'Published';
}

export class GetPublicationByIdErrorResponseDto
  implements GetPublicationByIdErrorResponse
{
  @IsNumber()
  code: GetPublicationByIdErrorResponse_ErrorCode;

  @IsString()
  message: string;
}

export class GetPublicationByIdResponseDto
  implements GetPublicationByIdResponse
{
  success?: GetPublicationByIdSuccessResponseDto;
  error?: GetPublicationByIdErrorResponseDto;
}
