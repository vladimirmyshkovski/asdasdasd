import {
  CreatePublicationErrorResponse,
  CreatePublicationErrorResponse_ErrorCode,
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication/publication.pb';
import {
  CreatePublicationArgs,
  CreatePublicationReturns,
} from '../../../edgeql/queries';
import { IsDate, IsString, IsUUID } from 'class-validator';

// export type CreatePublicationParamsType = Parameters<
//   typeof createPublication
// >[1];
// export type CreatePublicationReturnType = Awaited<
//   ReturnType<typeof createPublication>
// >;

export class CreatePublicationInputDto implements CreatePublicationArgs {
  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsUUID()
  channelId: string;

  @IsDate()
  startAt: Date;

  @IsDate()
  endAt: Date;
  /*
  @IsString()
  content: string;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];

  @IsString()
  publicationDate?: string;

  @IsString()
  deletionDate?: string;

  @IsString()
  channel?: string;
  */
}

export class CreatePublicationRequestDto implements CreatePublicationRequest {
  @IsUUID()
  channelId: string;

  @IsUUID()
  contentId: string;

  @IsUUID()
  planId: string;

  @IsUUID()
  postId: string;

  @IsString()
  startDate: string;

  @IsString()
  endDate: string;
  /*
  @IsString()
  content: string;

  @IsString()
  text: string;

  @IsArray()
  tags: string[];
  */
}

export class CreatePublicationOutputDto implements CreatePublicationReturns {
  // @IsUUID()
  id: string;
}

export class CreatePublicationSuccessResponseDto
  extends CreatePublicationOutputDto
  implements CreatePublicationSuccessResponse {}

export class CreatePublicationErrorResponseDto
  implements CreatePublicationErrorResponse
{
  // @IsNumber()
  code: CreatePublicationErrorResponse_ErrorCode;

  // @IsString()
  message: string;
}

export class CreatePublicationResponseDto implements CreatePublicationResponse {
  success?: CreatePublicationSuccessResponseDto;
  error?: CreatePublicationErrorResponseDto;
}
