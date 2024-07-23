// import { IsArray, IsString, IsUUID, IsNumber } from 'class-validator';
import {
  CreatePublicationErrorResponse,
  CreatePublicationErrorResponse_ErrorCode,
  CreatePublicationRequest,
  CreatePublicationResponse,
  CreatePublicationSuccessResponse,
} from '@kvads/proto/dist/target/cms/publication.pb';
import {
  CreatePublicationArgs,
  CreatePublicationReturns,
} from '../../../edgeql/queries';

// export type CreatePublicationParamsType = Parameters<
//   typeof createPublication
// >[1];
// export type CreatePublicationReturnType = Awaited<
//   ReturnType<typeof createPublication>
// >;

export class CreatePublicationInputDto implements CreatePublicationArgs {
  contentId: string;
  planId: string;
  postId: string;
  startAt: Date;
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
  channelId: string; //
  contentId: string;
  planId: string;
  postId: string; //
  startDate: string; //
  endDate: string; //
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
